/* exported TicTacMusic */

// Acht Takte in C-Dur. Jede Spalte der Melodie ist eine Achtelnote, 0 bedeutet Pause.
const TicTacMusic = (() => {
    const bars = [
        [36, [60, 64, 67], [76, 0, 79, 81, 0, 79, 76, 72]],
        [43, [59, 62, 67], [74, 0, 71, 74, 79, 0, 74, 0]],
        [45, [60, 64, 69], [72, 76, 0, 79, 81, 0, 84, 81]],
        [41, [60, 65, 69], [79, 77, 0, 76, 72, 0, 69, 0]],
        [36, [60, 64, 67], [76, 79, 0, 81, 84, 0, 83, 79]],
        [40, [59, 64, 67], [76, 0, 71, 74, 76, 79, 0, 76]],
        [41, [60, 65, 69], [77, 0, 81, 84, 0, 81, 77, 74]],
        [43, [59, 62, 67], [71, 74, 0, 79, 0, 74, 76, 0]]
    ];
    const bpm = 124;
    const stepDuration = 60 / bpm / 2;
    const aheadSeconds = 0.15;
    const refreshMs = 50;
    const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

    function playStep(context, output, step, start) {
        const [bass, chord, melody] = bars[Math.floor(step / 8) % bars.length];
        const beat = step % 8;
        function note(hz, wave, duration, level, endHz) {
            const oscillator = context.createOscillator();
            const envelope = context.createGain();
            oscillator.type = wave;
            oscillator.frequency.setValueAtTime(hz, start);
            if (endHz) oscillator.frequency.exponentialRampToValueAtTime(endHz, start + duration);
            envelope.gain.setValueAtTime(0, start);
            envelope.gain.linearRampToValueAtTime(level, start + 0.006);
            envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
            oscillator.connect(envelope);
            envelope.connect(output);
            oscillator.start(start);
            oscillator.stop(start + duration);
        }
        if (melody[beat]) note(frequency(melody[beat]), 'triangle', 0.32, 0.15);
        if (beat % 2) {
            for (const pitch of chord) note(frequency(pitch), 'sine', 0.18, 0.046);
            note(6000, 'triangle', 0.04, 0.022, 3200);
        } else {
            note(frequency(bass + (beat === 6 ? 7 : 0)), 'triangle', 0.42, 0.19);
            note(145, 'sine', 0.19, 0.22, 47);
        }
    }

    function start(context) {
        const output = context.createGain();
        output.gain.value = 0;
        output.connect(context.destination);
        let step = 0;
        let next = context.currentTime;
        function schedule() {
            // Nach einem ruhenden Tab keine verpassten Takte nachspielen.
            next = Math.max(next, context.currentTime);
            while (next < context.currentTime + aheadSeconds) {
                playStep(context, output, step++, next);
                next += stepDuration;
            }
        }
        schedule();
        const interval = setInterval(schedule, refreshMs);
        return {
            setVolume(volume) {
                output.gain.setTargetAtTime(volume, context.currentTime, 0.015);
            },
            stop() {
                clearInterval(interval);
                output.disconnect();
            }
        };
    }
    return { start };
})();
