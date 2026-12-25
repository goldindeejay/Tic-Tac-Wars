module.exports = function ({ assert, vm, scriptContext, html }) {
    const translations = vm.runInContext('TicTacTranslations', scriptContext);
    const placeholders = (value) => (value.match(/\{\d+\}/g) ?? []).sort().join();
    const languages = [...html.matchAll(/<option value="(\w+)" lang=/g)].map((match) => match[1]);
    assert(languages.join() === 'de,en,tr,es', 'Vier Sprachen im Menü');
    for (const lang of languages) {
        const missing = Object.entries(translations).filter(
            ([, messages]) => !messages[lang] || placeholders(messages[lang]) !== placeholders(messages.de)
        );
        assert(
            !missing.length,
            lang + ' – vollständige Übersetzung und Platzhalter ' + missing.map(([key]) => key).join()
        );
    }
    const keys = [...html.matchAll(/data-i18n[\w-]*="([^"]+)"/g)].flatMap((match) => match[1].split(' '));
    assert(
        keys.length > 100 && keys.every((key) => Object.hasOwn(translations, key)),
        'Statische Schlüssel im Katalog'
    );
};
