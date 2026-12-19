const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function projectFiles(directory, extension) {
    return fs
        .readdirSync(path.join(root, directory), { recursive: true })
        .filter((name) => name.endsWith(extension))
        .map((name) => directory + '/' + name.replaceAll(path.sep, '/'))
        .sort();
}

module.exports = function ({ html, assert }) {
    const scripts = Array.from(html.matchAll(/<script\b[^>]*\bsrc="(?!https?:)([^"]+)"/g), (match) => match[1]);
    const styles = Array.from(html.matchAll(/<link\b[^>]*\bhref="([^"]+\.css)"/g), (match) => match[1]);
    const sources = projectFiles('src', '.js');
    const stylesheets = projectFiles('styles', '.css');

    assert(scripts.sort().join() === sources.join(), 'Alle Spielskripte sind genau einmal eingebunden');
    assert(styles.toSorted().join() === stylesheets.join(), 'Alle Stylesheets sind genau einmal eingebunden');
    assert(styles[0] === 'styles/variables.css', 'Die gemeinsamen CSS-Variablen werden zuerst geladen');
    assert(styles.at(-1) === 'styles/responsive.css', 'Responsive Regeln folgen auf die Komponenten');

    const css = stylesheets.map((file) => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
    const definitions = new Set(Array.from(css.matchAll(/(--[\w-]+)\s*:/g), (match) => match[1]));
    const references = new Set(Array.from(css.matchAll(/var\(\s*(--[\w-]+)\s*\)/g), (match) => match[1]));
    const missing = [...references].filter((name) => !definitions.has(name));
    assert(!missing.length, 'Fehlende CSS-Variablen ' + missing.join(', '));
};
