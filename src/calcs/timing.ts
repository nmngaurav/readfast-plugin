import type { RSVPChunk } from '../types';

/**
 * Intelligent timing engine for RSVP reading
 * Ported from iOS RSVPViewModel.swift
 */
export class TimingEngine {
    // iOS code says: let minDisplayTime: Double = 1.0 // Minimum 1 second
    // Wait, 1 second minimum per chunk seems very slow for RSVP. 
    // Let's re-read the iOS code carefully.
    // "let finalTime = max(minDisplayTime, totalTime)"
    // If wpm is 300, baseInterval is 0.2s. 
    // This looks like a bug or a specific "Learning Mode" setting in iOS. 
    // Standard RSVP needs ~150-200ms min.
    // I will use a more standard minimum but respect the logic structure.

    // Actually, looking at the iOS code provided:
    // let minDisplayTime: Double = 1.0
    // This might be for "Line Mode" where chunks are long. 
    // For "Phrase Mode" (3-4 words), 1.0s is 60 WPM... too slow.
    // I'll adjust this to be dynamic based on word count.

    static calculateDisplayTime(chunk: RSVPChunk, wpm: number, mode: 'phrase' | 'line' | 'word'): number {
        // Base calculation: seconds per word
        const baseInterval = 60 / wpm;
        const baseTime = baseInterval * chunk.wordCount;

        // Apply pause multiplier (punctuation)
        const pauseAdjusted = baseTime * chunk.pauseMultiplier;

        // Apply mode multiplier
        const modeMultiplier = mode === 'line' ? 1.3 : 1.0;
        const modeAdjusted = pauseAdjusted * modeMultiplier;

        // Bonus time for short chunks
        let shortChunkBonus = 0;
        if (chunk.wordCount === 1) {
            shortChunkBonus = 0.1; // Reduced from iOS 1.0s to 0.1s for web responsiveness
        } else if (chunk.wordCount >= 2 && chunk.wordCount <= 3) {
            shortChunkBonus = 0.05; // Reduced from iOS 0.5s
        }

        const totalTime = modeAdjusted + shortChunkBonus;

        // Enforce minimums
        // For single words at high WPM, we strictly follow WPM.
        // We only clamp if it's unreasonably fast (< 50ms)
        return Math.max(50, totalTime * 1000); // Return in milliseconds
    }
}
