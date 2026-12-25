/* global TicTacTranslations */
/* exported TicTacLanguage */

const TicTacLanguage = (() => {
    const storageKey = 'tictacwars_language';
    const selector = typeof document !== 'undefined' && document.getElementById('language');
    const locales = Object.freeze({ de: 'de-DE', en: 'en-US', tr: 'tr-TR', es: 'es-ES' });
    function readLanguage() {
        if (!selector) return 'de';
        const requested = new URL(location.href).searchParams.get('lang');
        if (Object.hasOwn(locales, requested)) return requested;
        try {
            const stored = localStorage.getItem(storageKey);
            return Object.hasOwn(locales, stored) ? stored : 'de';
        } catch {
            return 'de';
        }
    }

    const language = readLanguage();
    // Platzhalter vor dem Einsetzen übersetzen. Namen und Protokolldaten bleiben unverändert.
    function text(key, ...values) {
        const template = TicTacTranslations[key]?.[language];
        if (typeof template !== 'string') throw new Error('Unknown translation: ' + key);
        return template.replace(/\{(\d+)\}/g, (_, index) => values[index]);
    }

    // Nur direkte Textknoten ersetzen. Verschachtelte Schalter, Symbole und Prozentwerte bleiben erhalten.
    function translateMarkup(root) {
        for (const element of root.querySelectorAll('[data-i18n]')) {
            const keys = element.dataset.i18n.split(' ');
            const nodes = Array.from(element.childNodes).filter(
                (node) => node.nodeType === 3 && /\p{L}{2}/u.test(node.data)
            );
            if (nodes.length !== keys.length) throw new Error('Invalid translation slots: ' + keys.join(', '));
            nodes.forEach((node, i) => {
                node.data = node.data.replace(node.data.trim(), () => text(keys[i]));
            });
        }
        for (const attr of ['title', 'aria-label', 'placeholder']) {
            const name = 'data-i18n-' + attr;
            for (const element of root.querySelectorAll('[' + name + ']'))
                element.setAttribute(attr, text(element.getAttribute(name)));
        }
    }
    if (selector) {
        document.documentElement.lang = language;
        translateMarkup(document.body);
        selector.value = language;
        selector.addEventListener('change', () => {
            const url = new URL(location.href);
            url.searchParams.set('lang', selector.value);
            try {
                localStorage.setItem(storageKey, selector.value);
            } catch {
                // Der URL-Parameter funktioniert auch bei gesperrtem Speicher.
            }
            location.replace(url.href);
        });
    }
    return Object.freeze({ text, translateMarkup, locale: locales[language] });
})();
