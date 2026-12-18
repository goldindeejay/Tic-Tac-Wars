module.exports = function ({
    assert,
    html,
    TicTacWars,
    document,
    tutC,
    tutNext,
    tutPrev,
    tutClose,
    tutDots,
    menuTutorial
}) {
    for (let s = 1; s <= 13; s++) assert(html.includes(`data-step="${s}"`), `Tutorial ${s}`);
    const tutorialKey = (key, shiftKey = false) =>
        document.dispatchEvent({ type: 'keydown', key, shiftKey, preventDefault() {} });
    TicTacWars.showTutorial();
    assert(tutC.open && document.activeElement === tutNext, 'Tutorial: Fokus startet auf Weiter');
    assert(tutPrev.style.display === 'none', 'Tutorial: Zurück-Button auf Schritt 1 unsichtbar');
    tutorialKey('ArrowRight');
    assert(tutPrev.style.display === 'inline-block', 'Tutorial: Pfeil-Rechts zeigt Zurück-Button');
    tutPrev.focus();
    tutPrev.click();
    assert(document.activeElement === tutNext, 'Tutorial: Fokus bleibt erhalten, wenn Zurück ausgeblendet wird');
    tutClose.focus();
    tutorialKey('Tab');
    assert(document.activeElement === tutDots.children[0], 'Tutorial: Tab bleibt im geöffneten Fenster');
    tutorialKey('Tab', true);
    assert(document.activeElement === tutClose, 'Tutorial: Umschalt+Tab bleibt im geöffneten Fenster');
    tutDots.children[12].click();
    assert(
        tutNext.textContent === 'Fertig' && tutDots.children[12].attributes['aria-current'] === 'step',
        'Tutorial: Letzter Schritt markiert, Fertig schließt das Fenster'
    );
    tutNext.click();
    assert(!tutC.open && document.activeElement === menuTutorial, 'Tutorial: Fertig gibt Fokus ans Menü zurück');
    menuTutorial.click();
    tutC.dispatchEvent({ type: 'cancel', preventDefault() {} });
    assert(!tutC.open && document.activeElement === menuTutorial, 'Tutorial: Escape gibt Fokus an Auslöser zurück');
};
