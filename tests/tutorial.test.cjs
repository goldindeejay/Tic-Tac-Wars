module.exports = function ({
    assert,
    html,
    TicTacWars,
    document,
    tutorialDialog,
    tutorialNext,
    tutorialPrevious,
    tutorialClose,
    tutorialDots,
    menuTutorial
}) {
    for (let s = 1; s <= 13; s++) assert(html.includes(`data-step="${s}"`), `Tutorial ${s}`);
    const tutorialKey = (key, shiftKey = false) =>
        document.dispatchEvent({ type: 'keydown', key, shiftKey, preventDefault() {} });
    TicTacWars.showTutorial();
    assert(tutorialDialog.open && document.activeElement === tutorialNext, 'Tutorial: Fokus startet auf Weiter');
    assert(tutorialPrevious.style.display === 'none', 'Tutorial: Zurück-Button auf Schritt 1 unsichtbar');
    tutorialKey('ArrowRight');
    assert(tutorialPrevious.style.display === 'inline-block', 'Tutorial: Pfeil-Rechts zeigt Zurück-Button');
    tutorialPrevious.focus();
    tutorialPrevious.click();
    assert(document.activeElement === tutorialNext, 'Tutorial: Fokus bleibt erhalten, wenn Zurück ausgeblendet wird');
    tutorialClose.focus();
    tutorialKey('Tab');
    assert(document.activeElement === tutorialDots.children[0], 'Tutorial: Tab bleibt im geöffneten Fenster');
    tutorialKey('Tab', true);
    assert(document.activeElement === tutorialClose, 'Tutorial: Umschalt+Tab bleibt im geöffneten Fenster');
    tutorialDots.children[12].click();
    assert(
        tutorialNext.textContent === 'Fertig' && tutorialDots.children[12].attributes['aria-current'] === 'step',
        'Tutorial: Letzter Schritt markiert, Fertig schließt das Fenster'
    );
    tutorialNext.click();
    assert(
        !tutorialDialog.open && document.activeElement === menuTutorial,
        'Tutorial: Fertig gibt Fokus ans Menü zurück'
    );
    menuTutorial.click();
    tutorialDialog.dispatchEvent({ type: 'cancel', preventDefault() {} });
    assert(
        !tutorialDialog.open && document.activeElement === menuTutorial,
        'Tutorial: Escape gibt Fokus an Auslöser zurück'
    );
};
