/* global TicTacEnglish */
/* exported TicTacLanguage */

const TicTacLanguage = (() => {
    const storageKey = 'tictacwars_language';
    const selector = typeof document !== 'undefined' && document.getElementById('language');
    function readLanguage() {
        if (!selector) return 'de';
        const requested = new URL(location.href).searchParams.get('lang');
        if (requested === 'en' || requested === 'de') return requested;
        try {
            return localStorage.getItem(storageKey) === 'en' ? 'en' : 'de';
        } catch {
            return 'de';
        }
    }

    const language = readLanguage();
    // Platzhalter vor dem Einsetzen übersetzen. Namen und Protokolldaten bleiben unverändert.
    function text(message, ...values) {
        const key =
            typeof message === 'string'
                ? message
                : message.reduce((key, part, index) => key + '{' + (index - 1) + '}' + part);
        const template = language === 'en' && Object.hasOwn(TicTacEnglish, key) ? TicTacEnglish[key] : key;
        return values.length ? template.replace(/\{(\d+)\}/g, (_, index) => values[index]) : template;
    }

    // Nur statische Vorlagen einmalig beim Aufbau übersetzen, keine Nutzereingaben.
    function translateMarkup(root) {
        if (language === 'de') return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            const source = node.data.trim();
            if (source) node.data = node.data.replace(source, () => text(source.replace(/\s+/g, ' ')));
        }
        for (const element of root.querySelectorAll('[title],[aria-label],[placeholder]')) {
            for (const attribute of ['title', 'aria-label', 'placeholder']) {
                if (element.hasAttribute(attribute))
                    element.setAttribute(attribute, text(element.getAttribute(attribute)));
            }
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
    return Object.freeze({ text, translateMarkup, locale: language === 'en' ? 'en-US' : 'de-DE' });
})();
