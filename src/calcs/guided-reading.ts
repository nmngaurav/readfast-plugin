

export interface GuidedReadingConfig {
    wpm: number;
    mode: 'off' | 'wordByWord' | 'sentence';
    isActive: boolean;
    isPaused: boolean;
}

/**
 * Guided Reading Engine
 * Ported from iOS GuidedReadingViewModel.swift
 */
export class GuidedReadingEngine {

    static calculateInterval(wpm: number, mode: 'off' | 'wordByWord' | 'sentence'): number {
        if (mode === 'off') return 1000;

        // iOS Logic:
        // let baseWPM = 200.0
        // let wpmRatio = Double(config.wordsPerMinute) / baseWPM
        // let baseInterval = 0.1
        // let scaledInterval = baseInterval / wpmRatio

        const baseWPM = 200;
        const wpmRatio = wpm / baseWPM;
        const baseInterval = 0.1; // 100ms
        const scaledInterval = baseInterval / wpmRatio;

        // Clamp between 25ms and 500ms
        return Math.max(25, Math.min(500, scaledInterval * 1000));
    }

    static calculateCharsToAdvance(wpm: number, intervalMs: number): number {
        // iOS Logic:
        // let averageWordLength = 5.0
        // let charactersPerMinute = Double(config.wordsPerMinute) * averageWordLength
        // let charactersPerSecond = charactersPerMinute / 60.0
        // let charactersThisUpdate = charactersPerSecond * currentInterval

        const averageWordLength = 5;
        const charsPerMinute = wpm * averageWordLength;
        const charsPerSecond = charsPerMinute / 60;
        const intervalSeconds = intervalMs / 1000;

        return Math.max(1, Math.round(charsPerSecond * intervalSeconds));
    }
}
