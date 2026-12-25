/* global TicTacLanguage */

// Der Direktstart bleibt ohne Service Worker verfügbar.
(() => {
    const button = document.getElementById('fullscreen');
    if (!button) return;
    if (document.fullscreenEnabled) {
        button.hidden = false;
        document.addEventListener('fullscreenchange', () => {
            button.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
        });
        button.addEventListener('click', async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen();
            } catch {
                document.getElementById('app-message').textContent = TicTacLanguage.text('fullscreenUnavailable');
            }
        });
    }
    if (!['http:', 'https:'].includes(location.protocol) || !('serviceWorker' in navigator)) return;
    const install = document.getElementById('install-app');
    let prompt;
    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        prompt = event;
        install.hidden = false;
    });
    install.addEventListener('click', async () => {
        if (!prompt) return;
        const request = prompt;
        prompt = null;
        install.hidden = true;
        try {
            await request.prompt();
        } catch {
            document.getElementById('app-message').textContent = TicTacLanguage.text('installUnavailable');
        }
    });
    window.addEventListener('appinstalled', () => {
        prompt = null;
        install.hidden = true;
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
        document.getElementById('app-message').textContent = TicTacLanguage.text('installUnavailable');
    });
})();
