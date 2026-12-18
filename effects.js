/**
 * Tic-Tac-Wars - Effekte und Animationen
 * Diese Datei enthält Funktionen für visuelle Effekte und Animationen
 */

// Partikeleffekte für das Spielfeld
document.addEventListener('DOMContentLoaded', () => {
    // Initialisiere tsParticles
    safeParticlesLoad('tsparticles', {
        fullScreen: {
            enable: false
        },
        fpsLimit: 60,
        particles: {
            number: {
                value: 0
            },
            color: {
                value: '#ffffff'
            },
            shape: {
                type: 'circle'
            },
            opacity: {
                value: 0.5
            },
            size: {
                value: 3
            },
            move: {
                enable: true,
                speed: 3,
                direction: 'none',
                random: true,
                straight: false,
                outModes: 'out'
            }
        },
        detectRetina: true
    });
});

// Animiere den Titel
document.addEventListener('DOMContentLoaded', () => {
    const titleLetters = document.querySelectorAll('.game-title div');

    // Verzögerte Animation für jeden Buchstaben
    titleLetters.forEach((letter, index) => {
        setTimeout(() => {
            letter.style.opacity = '1';
            letter.style.transform = 'translateY(0)';
        }, TicTacConfig.timings.titleLetterStep * index);
    });
});

// Funktion zum Animieren von Elementen beim Erscheinen
function animateElement(element, animationClass, duration = TicTacConfig.timings.elementAnimation) {
    element.classList.add(animationClass);
    setTimeout(() => {
        element.classList.remove(animationClass);
    }, duration);
}

// Funktion zum Erstellen eines Konfetti-Effekts bei Spielgewinn
function createConfettiEffect() {
    safeParticlesLoad('tsparticles', {
        fullScreen: {
            enable: true,
            zIndex: 1
        },
        particles: {
            number: {
                value: 0
            },
            color: {
                value: ['#00FFFC', '#FC00FF', '#fffc00']
            },
            shape: {
                type: ['circle', 'square']
            },
            opacity: {
                value: { min: 0.3, max: 0.8 }
            },
            size: {
                value: { min: 1, max: 5 }
            },
            move: {
                enable: true,
                speed: 3,
                direction: 'none',
                random: true,
                straight: false,
                outModes: 'out'
            }
        },
        detectRetina: true,
        emitters: [
            {
                direction: 'top-right',
                rate: {
                    delay: 0.1,
                    quantity: 10
                },
                position: {
                    x: 0,
                    y: 100
                },
                size: {
                    width: 0,
                    height: 0
                },
                life: {
                    duration: 0.3,
                    count: 1
                }
            },
            {
                direction: 'top-left',
                rate: {
                    delay: 0.1,
                    quantity: 10
                },
                position: {
                    x: 100,
                    y: 100
                },
                size: {
                    width: 0,
                    height: 0
                },
                life: {
                    duration: 0.3,
                    count: 1
                }
            }
        ]
    });

    setTimeout(() => {
        safeParticlesLoad('tsparticles', {
            fullScreen: {
                enable: false
            },
            particles: {
                number: {
                    value: 0
                }
            }
        });
    }, TicTacConfig.timings.confettiDuration);
}

// Funktion zum Erstellen eines Pulseffekts für Elemente
function createPulseEffect(element, color = '#ff9900', duration = TicTacConfig.timings.pulseDuration) {
    const originalBoxShadow = element.style.boxShadow;
    const originalTransition = element.style.transition;

    element.style.transition = `all ${duration / 1000}s ease-in-out`;
    element.style.boxShadow = `0 0 20px ${color}`;

    setTimeout(() => {
        element.style.boxShadow = originalBoxShadow;
        element.style.transition = originalTransition;
    }, duration);
}

// Funktion zum Erstellen eines Shake-Effekts für Elemente
function createShakeEffect(element, duration = TicTacConfig.timings.shakeDuration) {
    element.classList.add('shake-animation');

    setTimeout(() => {
        element.classList.remove('shake-animation');
    }, duration);
}

// Füge CSS für Shake-Animation hinzu
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake-animation {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        
        .shake-animation {
            animation: shake-animation 0.5s;
        }
    `;
    document.head.appendChild(style);
});

// Ausgelagerte Brett- und Banner-Effekte für Tic-Tac-Wars
function highlightWinnerCells(cellContainer, statusText, combination, scheduleRoundTask) {
    drawVictoryLine(cellContainer, combination);
    const cells = cellContainer.querySelectorAll('.cell');
    cells.forEach((cell, index) => {
        if (combination.includes(index)) {
            cell.classList.add('winner');
            const rect = cell.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            scheduleRoundTask(() => {
                triggerParticleEffect(x, y, ['#00ff00', '#ffff00', '#ffffff']);
            }, TicTacConfig.timings.animationDelay);
        }
    });
    if (statusText) {
        statusText.classList.add('updated');
        scheduleRoundTask(() => statusText.classList.remove('updated'), TicTacConfig.timings.statusPulseDelay);
    }
}

function showExtraMoveBanner(gameContainer) {
    const existing = document.querySelector('.extra-move-indicator');
    if (existing) existing.remove();
    const indicator = document.createElement('div');
    indicator.className = 'extra-move-indicator';
    indicator.textContent = 'Extrazug verfügbar!';
    gameContainer.appendChild(indicator);
    setTimeout(() => {
        if (indicator.parentNode) indicator.remove();
    }, TicTacConfig.timings.extraMoveBanner);
}

function showSpecialEffectBanner(gameContainer, type, text) {
    removeSpecialEffectBanner();
    const indicator = document.createElement('div');
    indicator.className = `special-effect-indicator ${type}-indicator`;
    indicator.textContent = text;
    gameContainer.appendChild(indicator);
}

function removeSpecialEffectBanner() {
    const indicator = document.querySelector('.special-effect-indicator');
    if (indicator) indicator.remove();
}

function drawVictoryLine(cellContainer, combination) {
    removeVictoryLine();
    if (!cellContainer || !Array.isArray(combination) || combination.length < 2) return;
    const host = cellContainer.parentElement || cellContainer;
    const cells = cellContainer.children;
    const firstCell = cells[combination.at(0)];
    const lastCell = cells[combination.at(-1)];
    if (!firstCell || !lastCell) return;

    const hostRect = host.getBoundingClientRect();
    const r1 = firstCell.getBoundingClientRect();
    const r2 = lastCell.getBoundingClientRect();

    const x1 = r1.left - hostRect.left + r1.width / 2;
    const y1 = r1.top - hostRect.top + r1.height / 2;
    const x2 = r2.left - hostRect.left + r2.width / 2;
    const y2 = r2.top - hostRect.top + r2.height / 2;

    const len = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

    host.style.position = 'relative';
    const bar = document.createElement('div');
    bar.id = 'victory-line-svg';
    if (bar.style) {
        bar.style.cssText = `position:absolute; left:${x1}px; top:${y1 - 4}px; width:${len}px; height:8px; background:#ffea00; border-radius:6px; box-shadow:0 0 14px #ff9900, 0 0 24px #ffea00; transform-origin:0 50%; transform:rotate(${angle}deg); pointer-events:none; z-index:9999;`;
    }
    host.appendChild(bar);
}

function removeVictoryLine() {
    const oldBar = document.getElementById('victory-line-svg');
    if (oldBar) oldBar.remove();
}
