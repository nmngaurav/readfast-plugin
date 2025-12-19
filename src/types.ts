export interface RSVPChunk {
    text: string;
    wordCount: number;
    hasEndPunctuation: boolean;
    pauseMultiplier: number;
}

export interface ScreenConfig {
    screenWidthDp: number;
    fontSize: number;
}

export const NORMAL_PACE = 1.0;
export const COMMA_PAUSE = 1.5;
export const SENTENCE_PAUSE = 2.0;
