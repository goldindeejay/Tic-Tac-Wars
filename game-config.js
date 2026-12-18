// Zeitangaben in Millisekunden, Wahrscheinlichkeiten als Werte zwischen 0 und 1.
const TicTacConfig = Object.freeze({
    timings: Object.freeze({
        titleLetterStep: 100,
        elementAnimation: 500,
        confettiDuration: 3000,
        pulseDuration: 1000,
        shakeDuration: 500,
        extraMoveBanner: 1800,
        flightTime: 360,
        fieldPulse: 560,
        trailFade: 240,
        demoPlacement: 120,
        computerMoveDelay: 400,
        animationDelay: 300,
        explosionDelay: 500,
        statusPulseDelay: 500,
        shortIndicatorDelay: 850,
        dudIndicatorDelay: 900,
        shieldFlashDelay: 1000,
        effectIndicatorDelay: 1100,
        longIndicatorDelay: 2000,
        shiftResolutionDelay: 700,
        mirrorResolutionDelay: 700,
        bounceStart: 65,
        bounceStep: 30,
        directStart: 125,
        directStep: 75,
        directionalResolutionDelay: 350,
        reducedMotionDelay: 150,
        comebackHighlight: 1500,
        comebackStartIndicator: 2400,
        comebackIndicator: 2600,
        turnDuration: 10_000,
        timerRefresh: 100
    }),
    probabilities: Object.freeze({
        startingPlayerHuman: 0.5,
        mediumRandomMove: 0.45,
        bombTrigger: 0.75,
        wildTrigger: 0.65,
        directionalTrigger: 0.85,
        shiftTrigger: 0.8,
        mirrorTrigger: 0.7
    }),
    comeback: Object.freeze({
        onePointGapChance: 0.55,
        largerGapChance: 0.8,
        centerCandidates: 4,
        crossChance: 0.5,
        emergencyChance: 0.55,
        minFill: 0.35,
        maxFill: 0.65,
        midMatchChance: 0.35,
        shieldChance: 0.5
    }),
    ai: Object.freeze({
        memoryLimit: 2500,
        adaptiveWinDelta: 1,
        adaptiveLossDelta: -1.2,
        adaptiveTieDelta: 0.2,
        minMemoryScore: -5,
        maxMemoryScore: 5,
        memoryPrecision: 3,
        depth3x3: 9,
        depth5x5: 2,
        depth7x7: 1,
        winScore: 1000,
        depthPenalty: 10,
        centerDistancePenalty: 0.05,
        specialFieldBonus: 4.5,
        adaptiveBonusMultiplier: 4,
        ownLineBase: 4,
        opponentThreatMultiplier: 1.15
    }),
    board: Object.freeze({ specialFieldDensity: 0.2 }),
    ui: Object.freeze({
        maxVisibleLogEntries: 25,
        matchHistoryLimit: 5,
        timerWarningFraction: 0.6,
        timerCriticalFraction: 0.3
    }),
    chanceLabel(key) {
        if (!Object.hasOwn(this.probabilities, key)) {
            throw new Error(`Unknown probability key: ${String(key)}`);
        }
        const probability = this.probabilities[key];
        if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
            throw new RangeError(`Invalid probability for ${key}: ${probability}`);
        }
        return probability.toLocaleString('de-DE', { style: 'percent', maximumFractionDigits: 2 });
    }
});
