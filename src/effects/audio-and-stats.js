/* global TicTacConfig */
/* exported TicTacAudioStats */

const TicTacAudioStats = (() => {
    const STATS_KEY = 'tictacwars_lifetime_stats_v1';
    const AUDIO_PREF_KEY = 'tictacwars_audio_prefs_v1';
    let audioContext = null;
    let audioPreferences = { muted: false, volume: 0.35, theme: 'retro' };

    try {
        const saved = JSON.parse(localStorage.getItem(AUDIO_PREF_KEY));
        if (saved && typeof saved === 'object') audioPreferences = Object.assign(audioPreferences, saved);
    } catch {
        // Bei unlesbaren Einstellungen gelten die Audio-Standardwerte.
    }

    let stats = { wins: 0, losses: 0, ties: 0, streak: 0, bestStreak: 0 };
    try {
        const savedStats = JSON.parse(localStorage.getItem(STATS_KEY));
        if (savedStats && typeof savedStats === 'object') stats = Object.assign(stats, savedStats);
    } catch {
        // Bei unlesbaren Daten beginnt die Statistik mit null Punkten.
    }

    function saveAudioPreferences() {
        try {
            localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify(audioPreferences));
        } catch {
            // Bei gesperrtem Speicher gelten die Einstellungen für diese Sitzung.
        }
    }
    function saveStats() {
        try {
            localStorage.setItem(STATS_KEY, JSON.stringify(stats));
        } catch {
            // Bei gesperrtem Speicher bleiben die Ergebnisse für diese Sitzung verfügbar.
        }
    }

    function ensureAudio() {
        if (!audioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) audioContext = new AudioContextClass();
        }
        if (audioContext && audioContext.state === 'suspended') audioContext.resume();
        return audioContext;
    }

    function playTone(frequency, duration, type, delay = 0) {
        if (audioPreferences.muted || audioPreferences.volume <= 0.01) return;
        const soundContext = ensureAudio();
        if (!soundContext) return;
        const now = soundContext.currentTime + delay;
        const oscillator = soundContext.createOscillator();
        const gain = soundContext.createGain();
        const wave =
            audioPreferences.theme === 'scifi' ? 'sawtooth' : audioPreferences.theme === 'soft' ? 'sine' : type;
        const pitchMultiplier =
            audioPreferences.theme === 'scifi' ? 1.25 : audioPreferences.theme === 'soft' ? 0.85 : 1.0;

        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(frequency * pitchMultiplier, now);
        gain.gain.setValueAtTime(audioPreferences.volume * 0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        oscillator.connect(gain);
        gain.connect(soundContext.destination);
        oscillator.onended = () => {
            oscillator.disconnect();
            gain.disconnect();
        };
        oscillator.start(now);
        oscillator.stop(now + duration);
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
        const timeLabel = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
        if (outcome === 'win') {
            stats.wins++;
            stats.streak++;
            stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
            stats.history.unshift(`🏆 Sieg (${timeLabel})`);
            playSound('win');
        } else if (outcome === 'lose') {
            stats.losses++;
            stats.streak = 0;
            stats.history.unshift(`💀 Niederlage (${timeLabel})`);
            playSound('lose');
        } else if (outcome === 'tie') {
            stats.ties++;
            stats.history.unshift(`🤝 Remis (${timeLabel})`);
            playSound('tie');
        }
        stats.history = stats.history.slice(0, TicTacConfig.ui.matchHistoryLimit);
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
        const scoresElement = document.getElementById('scores-text');
        if (!scoresElement) return;
        let banner = document.getElementById('lifetime-stats-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'lifetime-stats-banner';
            banner.className = 'lifetime-stats';
            scoresElement.insertAdjacentElement('afterend', banner);
        }
        banner.textContent = `Gesamtbilanz: ${stats.wins} Siege | ${stats.losses} Niederlagen | ${stats.ties} Remis • Serie: ${stats.streak} (Rekord: ${stats.bestStreak}) `;
        const resetStatsButton = document.createElement('button');
        resetStatsButton.type = 'button';
        resetStatsButton.id = 'reset-lifetime-stats-btn';
        resetStatsButton.textContent = 'Zurücksetzen';
        resetStatsButton.onclick = resetStats;
        banner.appendChild(resetStatsButton);

        let historyElement = document.getElementById('match-history-banner');
        if (!historyElement) {
            historyElement = document.createElement('div');
            historyElement.id = 'match-history-banner';
            banner.insertAdjacentElement('afterend', historyElement);
        }
        const recentMatches = Array.isArray(stats.history) ? stats.history : [];
        historyElement.textContent =
            recentMatches.length > 0
                ? `Letzte Partien: ${recentMatches.slice(0, TicTacConfig.ui.matchHistoryLimit).join(' • ')}`
                : '';
    }

    function initAudioControls() {
        if (document.getElementById('audio-control-bar')) return;
        const bar = document.createElement('div');
        bar.id = 'audio-control-bar';

        const muteButton = document.createElement('button');
        muteButton.type = 'button';
        muteButton.textContent = audioPreferences.muted ? '🔇' : '🔊';
        muteButton.title = 'Ton an/aus';

        const volumeSlider = document.createElement('input');
        volumeSlider.type = 'range';
        volumeSlider.min = '0';
        volumeSlider.max = '1';
        volumeSlider.step = '0.05';
        volumeSlider.value = String(audioPreferences.volume);
        volumeSlider.title = 'Lautstärke';

        const themeSelector = document.createElement('select');
        themeSelector.title = 'Klangwelt wählen';
        [
            ['retro', '8-Bit'],
            ['scifi', 'Sci-Fi'],
            ['soft', 'Dezent']
        ].forEach(([themeValue, label]) => {
            const option = document.createElement('option');
            option.value = themeValue;
            option.textContent = label;
            if (audioPreferences.theme === themeValue) option.selected = true;
            themeSelector.appendChild(option);
        });

        muteButton.onclick = () => {
            audioPreferences.muted = !audioPreferences.muted;
            muteButton.textContent = audioPreferences.muted ? '🔇' : '🔊';
            saveAudioPreferences();
        };
        volumeSlider.oninput = () => {
            audioPreferences.volume = parseFloat(volumeSlider.value);
            audioPreferences.muted = audioPreferences.volume === 0;
            muteButton.textContent = audioPreferences.muted ? '🔇' : '🔊';
            saveAudioPreferences();
        };
        themeSelector.onchange = () => {
            audioPreferences.theme = themeSelector.value;
            saveAudioPreferences();
            playSound('place');
        };

        bar.append(muteButton, volumeSlider, themeSelector);
        (document.querySelector('.container') || document.body).appendChild(bar);
        renderStatsBanner();
    }

    document.addEventListener('DOMContentLoaded', initAudioControls);
    return { playSound, recordOutcome, renderStatsBanner };
})();
