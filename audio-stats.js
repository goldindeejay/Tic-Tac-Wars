const TicTacAudioStats = (() => {
    const STATS_KEY = 'tictacwars_lifetime_stats_v1';
    const AUDIO_PREF_KEY = 'tictacwars_audio_prefs_v1';
    let audioCtx = null;
    let prefs = { muted: false, volume: 0.35, theme: 'retro' };

    try {
        const saved = JSON.parse(localStorage.getItem(AUDIO_PREF_KEY));
        if (saved && typeof saved === 'object') prefs = Object.assign(prefs, saved);
    } catch (_) {}

    let stats = { wins: 0, losses: 0, ties: 0, streak: 0, bestStreak: 0 };
    try {
        const savedStats = JSON.parse(localStorage.getItem(STATS_KEY));
        if (savedStats && typeof savedStats === 'object') stats = Object.assign(stats, savedStats);
    } catch (_) {}

    function savePrefs() {
        try {
            localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify(prefs));
        } catch (_) {}
    }
    function saveStats() {
        try {
            localStorage.setItem(STATS_KEY, JSON.stringify(stats));
        } catch (_) {}
    }

    function ensureAudio() {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
    }

    function playTone(freq, duration, type, delay = 0) {
        if (prefs.muted || prefs.volume <= 0.01) return;
        const ctx = ensureAudio();
        if (!ctx) return;
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const wave = prefs.theme === 'scifi' ? 'sawtooth' : prefs.theme === 'soft' ? 'sine' : type;
        const pitchMult = prefs.theme === 'scifi' ? 1.25 : prefs.theme === 'soft' ? 0.85 : 1.0;

        osc.type = wave;
        osc.frequency.setValueAtTime(freq * pitchMult, now);
        gain.gain.setValueAtTime(prefs.volume * 0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
            osc.disconnect();
            gain.disconnect();
        };
        osc.start(now);
        osc.stop(now + duration);
    }

    function playSound(name) {
        switch (name) {
            case 'place':
                playTone(440, 0.09, 'triangle');
                break;
            case 'bomb':
                playTone(120, 0.28, 'sawtooth');
                playTone(75, 0.35, 'square', 0.08);
                break;
            case 'shield':
                playTone(520, 0.14, 'sine');
                playTone(780, 0.2, 'sine', 0.09);
                break;
            case 'wild':
                playTone(392, 0.12, 'triangle');
                playTone(587, 0.14, 'triangle', 0.08);
                playTone(784, 0.2, 'triangle', 0.16);
                break;
            case 'dud':
                playTone(210, 0.15, 'square');
                playTone(165, 0.22, 'square', 0.12);
                break;
            case 'win':
                new Array(523, 659, 784, 1047).forEach((f, i) => playTone(f, 0.18, 'triangle', i * 0.1));
                break;
            case 'lose':
                new Array(392, 349, 311, 261).forEach((f, i) => playTone(f, 0.2, 'sawtooth', i * 0.12));
                break;
            case 'tie':
                playTone(330, 0.18, 'sine');
                playTone(330, 0.22, 'sine', 0.18);
                break;
            default:
                playTone(600, 0.12, 'triangle');
                break;
        }
    }

    function recordOutcome(outcome) {
        if (!Array.isArray(stats.history)) stats.history = [];
        const timeStr = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
        if (outcome === 'win') {
            stats.wins++;
            stats.streak++;
            stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
            stats.history.unshift(`🏆 Sieg (${timeStr})`);
            playSound('win');
        } else if (outcome === 'lose') {
            stats.losses++;
            stats.streak = 0;
            stats.history.unshift(`💀 Niederlage (${timeStr})`);
            playSound('lose');
        } else if (outcome === 'tie') {
            stats.ties++;
            stats.history.unshift(`🤝 Remis (${timeStr})`);
            playSound('tie');
        }
        stats.history = stats.history.slice(0, 5);
        saveStats();
        renderStatsBanner();
    }

    function resetStats() {
        if (!confirm('Möchtest du deine dauerhafte Gesamtbilanz und Siegesserie wirklich auf 0 zurücksetzen?')) return;
        stats = { wins: 0, losses: 0, ties: 0, streak: 0, bestStreak: 0, history: [] };
        saveStats();
        renderStatsBanner();
    }

    function renderStatsBanner() {
        const scoresEl = document.getElementById('scores-text');
        if (!scoresEl) return;
        let banner = document.getElementById('lifetime-stats-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'lifetime-stats-banner';
            banner.className = 'lifetime-stats';
            scoresEl.insertAdjacentElement('afterend', banner);
        }
        banner.innerHTML =
            `Gesamtbilanz: ${stats.wins} Siege | ${stats.losses} Niederlagen | ${stats.ties} Remis • Serie: ${stats.streak} (Rekord: ${stats.bestStreak}) ` +
            `<button type="button" id="reset-lifetime-stats-btn" style="margin-left:8px; padding:2px 8px; font-size:0.78rem; border-radius:6px; border:1px solid #ff9900; background:#0f3460; color:#fff; cursor:pointer;">Zurücksetzen</button>`;
        const btn = document.getElementById('reset-lifetime-stats-btn');
        if (btn) btn.onclick = resetStats;

        let histEl = document.getElementById('match-history-banner');
        if (!histEl) {
            histEl = document.createElement('div');
            histEl.id = 'match-history-banner';
            histEl.style.cssText = 'text-align:center; margin-top:6px; font-size:0.82rem; color:#8d99ae;';
            banner.insertAdjacentElement('afterend', histEl);
        }
        const hist = Array.isArray(stats.history) ? stats.history : [];
        histEl.textContent = hist.length > 0 ? `Letzte Partien: ${hist.slice(0, 5).join(' • ')}` : '';
    }

    function initAudioControls() {
        if (document.getElementById('audio-control-bar')) return;
        const bar = document.createElement('div');
        bar.id = 'audio-control-bar';
        bar.style.cssText =
            'display:flex; align-items:center; gap:8px; background:rgba(15,52,96,0.92); padding:6px 12px; border-radius:24px; border:1px solid rgba(255,153,0,0.45); box-shadow:0 4px 12px rgba(0,0,0,0.35);';

        const muteBtn = document.createElement('button');
        muteBtn.type = 'button';
        muteBtn.textContent = prefs.muted ? '🔇' : '🔊';
        muteBtn.title = 'Ton an/aus';
        muteBtn.style.cssText = 'background:none; border:none; font-size:1.2rem; cursor:pointer; color:#fff;';

        const volSlider = document.createElement('input');
        volSlider.type = 'range';
        volSlider.min = '0';
        volSlider.max = '1';
        volSlider.step = '0.05';
        volSlider.value = String(prefs.volume);
        volSlider.title = 'Lautstärke';
        volSlider.style.cssText = 'width:65px; accent-color:#ff9900; cursor:pointer;';

        const themeSel = document.createElement('select');
        themeSel.title = 'Klangwelt wählen';
        themeSel.style.cssText =
            'background:#16213e; color:#fff; border:1px solid #4361ee; border-radius:6px; padding:2px 6px; font-size:0.78rem; cursor:pointer;';
        [
            ['retro', '8-Bit'],
            ['scifi', 'Sci-Fi'],
            ['soft', 'Dezent']
        ].forEach(([val, lbl]) => {
            const o = document.createElement('option');
            o.value = val;
            o.textContent = lbl;
            if (prefs.theme === val) o.selected = true;
            themeSel.appendChild(o);
        });

        muteBtn.onclick = () => {
            prefs.muted = !prefs.muted;
            muteBtn.textContent = prefs.muted ? '🔇' : '🔊';
            savePrefs();
        };
        volSlider.oninput = () => {
            prefs.volume = parseFloat(volSlider.value);
            prefs.muted = prefs.volume === 0;
            muteBtn.textContent = prefs.muted ? '🔇' : '🔊';
            savePrefs();
        };
        themeSel.onchange = () => {
            prefs.theme = themeSel.value;
            savePrefs();
            playSound('place');
        };

        bar.append(muteBtn, volSlider, themeSel);
        (document.querySelector('.container') || document.body).appendChild(bar);
        renderStatsBanner();
    }

    document.addEventListener('DOMContentLoaded', initAudioControls);
    return { playSound, recordOutcome, renderStatsBanner };
})();
