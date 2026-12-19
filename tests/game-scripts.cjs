const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptNames = Array.from(html.matchAll(/<script\s+src="(src\/[\w/-]+\.js)"/g), (match) => match[1]);
// Nur mit Datei-URLs kann Node die VM-Skripte im Abdeckungsbericht den Quelldateien zuordnen.
const scripts = scriptNames.map((name) => {
    const url = pathToFileURL(path.join(root, name));
    return [url.href, fs.readFileSync(url, 'utf8')];
});
module.exports = { html, scriptNames, scripts };
