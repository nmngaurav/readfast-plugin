import { NORMAL_PACE, COMMA_PAUSE, SENTENCE_PAUSE } from '../types';
import type { RSVPChunk, ScreenConfig } from '../types';

/**
 * Intelligent chunking service for RSVP reading
 * Ported from RSVPChunkingService.kt
 */
export class RSVPChunkingService {
    private static readonly LONG_SENTENCE_THRESHOLD = 80; // characters

    /**
     * Chunk text word-by-word (one word per chunk)
     */
    static chunkIntoWords(text: string): RSVPChunk[] {
        const words = text.split(/\s+/).filter(w => w.length > 0);

        if (words.length === 0) {
            return [];
        }

        return words.map(word => this.createRSVPChunk([word]));
    }

    /**
     * Chunk text into phrases (3-5 words) respecting punctuation
     */
    static chunkIntoPhrases(text: string, targetSize: number = 4): RSVPChunk[] {
        const words = text.split(/\s+/).filter(w => w.length > 0);

        if (words.length === 0) {
            return [];
        }

        const chunks: RSVPChunk[] = [];
        let currentChunk: string[] = [];

        for (const word of words) {
            currentChunk.push(word);

            const shouldEndChunk =
                currentChunk.length >= targetSize ||
                word.endsWith(".") ||
                word.endsWith("!") ||
                word.endsWith("?") ||
                word.endsWith(";") ||
                (word.endsWith(",") && currentChunk.length >= 3);

            if (shouldEndChunk) {
                chunks.push(this.createRSVPChunk(currentChunk));
                currentChunk = [];
            }
        }

        if (currentChunk.length > 0) {
            chunks.push(this.createRSVPChunk(currentChunk));
        }

        return chunks;
    }

    /**
     * Chunk text into visual lines optimized for screen
     * Note: logic slightly simplified for web as we don't have exact dp measure easily,
     * but we can assume a character width approximation or pass in a measure function later.
     * For now, we will stick to the sentence splitting logic.
     */
    static chunkIntoLines(text: string, _screenConfig: ScreenConfig): RSVPChunk[] {
        const cleanedText = text.trim();
        if (!cleanedText) return [];

        const sentences = this.splitIntoSentences(cleanedText);
        const chunks: RSVPChunk[] = [];

        for (const sentence of sentences) {
            const trimmedSentence = sentence.trim();

            if (trimmedSentence.length > this.LONG_SENTENCE_THRESHOLD) {
                const parts = this.splitSentenceFlexibly(trimmedSentence);
                parts.forEach(part => chunks.push(this.createLineChunk(part)));
            } else {
                chunks.push(this.createLineChunk(trimmedSentence));
            }
        }

        return chunks;
    }

    private static createRSVPChunk(words: string[]): RSVPChunk {
        const text = words.join(" ");
        const lastWord = words[words.length - 1] || "";
        const pauseMultiplier = this.calculatePauseMultiplier(lastWord);

        return {
            text,
            wordCount: words.length,
            hasEndPunctuation: this.hasPunctuation(lastWord),
            pauseMultiplier
        };
    }

    private static createLineChunk(text: string): RSVPChunk {
        const words = text.split(/\s+/).filter(w => w.length > 0);
        const lastChar = text[text.length - 1];
        const hasEndPunctuation = lastChar === '.' || lastChar === '!' || lastChar === '?';
        const pauseMultiplier = hasEndPunctuation ? 1.5 : 1.0;

        return {
            text,
            wordCount: words.length,
            hasEndPunctuation,
            pauseMultiplier
        };
    }

    private static calculatePauseMultiplier(word: string): number {
        if (word.endsWith(".") || word.endsWith("!") || word.endsWith("?")) {
            return SENTENCE_PAUSE;
        }
        if (word.endsWith(",") || word.endsWith(";")) {
            return COMMA_PAUSE;
        }
        return NORMAL_PACE;
    }

    private static hasPunctuation(word: string): boolean {
        return /[.!?,;:]$/.test(word);
    }

    /**
     * Split text into sentence-level chunks for Chunk Reading mode.
     * Returns an array of sentence strings, each suitable for comfortable one-at-a-time reading.
     */
    static chunkBySentence(text: string): string[] {
        return this.splitIntoSentences(text.trim()).filter(s => s.trim().length > 0);
    }

    private static splitIntoSentences(text: string): string[] {
        const sentences: string[] = [];
        let currentSentence = "";
        let insideQuotes = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            currentSentence += char;

            if (char === '"') {
                insideQuotes = !insideQuotes;
            }

            if (!insideQuotes && (char === '.' || char === '!' || char === '?')) {
                if (this.isValidSentenceEnd(text, i)) {
                    const sentence = currentSentence.trim();
                    if (sentence) {
                        sentences.push(sentence);
                    }
                    currentSentence = "";
                }
            }
        }

        const remaining = currentSentence.trim();
        if (remaining) {
            sentences.push(remaining);
        }

        return sentences;
    }

    private static isValidSentenceEnd(text: string, index: number): boolean {
        if (index >= text.length - 1) return true;

        const nextChar = text[index + 1];

        // Check if followed by whitespace and then an uppercase letter
        if (/\s/.test(nextChar)) {
            const afterWhitespace = text.substring(index + 1).trim()[0];
            return afterWhitespace ? /[A-Z]/.test(afterWhitespace) : false;
        }

        return false;
    }

    private static splitSentenceFlexibly(sentence: string): string[] {
        const words = sentence.split(/\s+/).filter(w => w.length > 0);

        if (words.length <= 2) {
            return [sentence];
        }

        const targetSplitPoint = Math.floor(words.length * 0.6);
        let bestSplitIndex = Math.max(1, Math.min(targetSplitPoint, words.length - 1));

        const searchStart = Math.max(1, targetSplitPoint - 3);
        const searchEnd = Math.min(words.length - 1, targetSplitPoint + 3);

        for (let i = searchStart; i <= searchEnd; i++) {
            const word = words[i];

            const hasReviewablePunctuation = /[.,;:]$/.test(word);
            const isConjunction = ["and", "but", "or", "so", "yet", "for", "nor"].includes(word.toLowerCase());

            const isGoodBreakPoint = (hasReviewablePunctuation || isConjunction) &&
                !word.includes('"') &&
                !word.includes('-');

            if (isGoodBreakPoint) {
                const firstPartLen = words.slice(0, i + 1).join(" ").length;
                const secondPartLen = words.slice(i + 1).join(" ").length;

                if (firstPartLen > 15 && secondPartLen > 15) {
                    bestSplitIndex = i + 1;
                    if (word.endsWith(".")) break;
                }
            }
        }

        const firstPart = words.slice(0, bestSplitIndex).join(" ");
        const secondPart = words.slice(bestSplitIndex).join(" ");

        return [firstPart, secondPart];
    }
}
