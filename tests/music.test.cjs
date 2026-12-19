module.exports = function ({ assert, browserWindow, vm, scriptContext }) {
    const music = vm.runInContext('TicTacMusic', scriptContext);
    const notes = [];
    let tick,
        volume,
        disconnected = false;
    browserWindow.setInterval = (fn) => {
        tick = fn;
        return 7;
    };
    browserWindow.clearInterval = (id) => {
        if (id === 7) tick = null;
    };
    const context = {
        currentTime: 0,
        createGain() {
            return {
                connect() {},
                disconnect() {
                    disconnected = true;
                },
                gain: {
                    setTargetAtTime(value) {
                        volume = value;
                    },
                    setValueAtTime() {},
                    linearRampToValueAtTime() {},
                    exponentialRampToValueAtTime() {}
                }
            };
        },
        createOscillator() {
            const note = {};
            notes.push(note);
            return {
                frequency: {
                    setValueAtTime(value) {
                        note.hz = value;
                    },
                    exponentialRampToValueAtTime() {}
                },
                connect() {},
                start(time) {
                    note.start = time;
                },
                stop(time) {
                    note.end = time;
                }
            };
        }
    };
    const track = music.start(context);
    track.setVolume(0.35);
    assert(volume === 0.35, 'Musik übernimmt die gemeinsame Lautstärke');
    for (let i = 1; i <= 340; i++) {
        context.currentTime = i / 20;
        tick();
    }
    const starts = [...new Set(notes.map((note) => note.start))];
    const pitches = (start) =>
        notes
            .filter((note) => note.start === start)
            .map((note) => note.hz)
            .join();
    assert(
        starts.length > 64 && pitches(starts[0]) === pitches(starts[64]) && pitches(starts[0]) !== pitches(starts[1]),
        'Die Melodie wiederholt sich nach acht Takten'
    );
    assert(
        notes.every((note) => note.hz > 0 && note.end > note.start && note.end - note.start < 1),
        'Alle Töne sind zeitlich begrenzt'
    );
    const before = notes.length;
    context.currentTime += 90;
    tick();
    assert(
        notes.length > before && notes.slice(before).every((note) => note.start >= context.currentTime),
        'Kein Nachholen verpasster Takte'
    );
    track.stop();
    assert(disconnected && tick === null, 'Musik stoppt Ton und Zeitgeber');
};
