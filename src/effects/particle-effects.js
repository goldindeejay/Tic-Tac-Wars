/* global TicTacConfig */
/* exported TicTacParticles */

// Ein gemeinsamer, begrenzter Partikelpool. Die Optik verbraucht keinen Spielzufall.
const TicTacParticles = (() => {
    const layer = document.getElementById('particle-layer');
    const limit = 160;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const palette = ['#ffb347', '#5be2ff', '#e878ff', '#fff', '#9cf79c'];

    function emit(x, y, colors, count, size, style) {
        if (!layer?.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const confetti = style === 'confetti';
        const duration = confetti ? TicTacConfig.timings.confettiDuration : TicTacConfig.timings.fieldPulse;
        const amount = Math.min(count, limit - layer.childElementCount);
        for (let i = 0; i < amount; i++) {
            const angle = i * goldenAngle;
            const distance = style === 'shield' ? 42 : 16 + ((i * 37) % (style === 'bomb' ? 110 : 52));
            const dx = Math.cos(angle) * distance;
            const dy = confetti ? window.innerHeight + 48 : Math.sin(angle) * distance;
            const particle = document.createElement('i');
            const left = confetti ? ((i * 67) % 101) + 'vw' : x + 'px';
            Object.assign(particle.style, {
                left,
                top: (confetti ? -24 : y) + 'px',
                backgroundColor: colors[i % colors.length],
                width: size + 'px',
                height: (confetti ? size * 2 : size) + 'px',
                borderRadius: confetti ? '1px' : '50%'
            });
            layer.append(particle);
            const spin = confetti ? 540 + (i % 5) * 90 : 0;
            const motion = particle.animate(
                [
                    { transform: 'translate(-50%, -50%) scale(0.5)', opacity: 0.95 },
                    { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + spin + 'deg)', opacity: 0 }
                ],
                {
                    duration: duration * (0.68 + (0.32 * (i % 11)) / 10),
                    delay: confetti ? (i % 10) * 33 : 0,
                    easing: confetti ? 'ease-in' : 'ease-out',
                    fill: 'backwards'
                }
            );
            motion.onfinish = motion.oncancel = () => particle.remove();
        }
    }
    return {
        burst: (x, y, colors = palette, count = 24, size = 4) => emit(x, y, colors, count, size),
        explosion: (x, y) => emit(x, y, ['#ff3700', '#ff9900', '#fff69c'], 54, 6, 'bomb'),
        shield: (x, y) => emit(x, y, ['#5be2ff', '#779cff'], 30, 4, 'shield'),
        swap: (x, y) => emit(x, y, ['#ae74ef', '#fce0ff'], 18, 5),
        wild: (x, y) => emit(x, y, ['#7af375', '#f0f575'], 26, 5),
        confetti: () => emit(0, 0, palette, 85, 6, 'confetti'),
        clear: () => layer?.replaceChildren()
    };
})();
