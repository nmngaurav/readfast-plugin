export interface RSVPChunk {
    text: string;
    wordCount: number;
    hasEndPunctuation: boolean;
    pauseMultiplier: number;
}

export interface ScreenConfig {
    width: number;
    height: number;
    fontSize: number;
}

export const NORMAL_PACE = 1.0;
export const COMMA_PAUSE = 1.5;
export const SENTENCE_PAUSE = 2.0;

export type ReaderMode = 'scroll' | 'rsvp' | 'guided';
export type RSVPMode = 'phrase' | 'line' | 'word';
export type GuidedMode = 'wordByWord' | 'sentence' | 'off';
export type FontStyle = 'normal' | 'bionic' | 'half-bold';

export interface ReaderConfig {
    wpm: number;
    mode: ReaderMode;
    rsvpMode: RSVPMode;
    guidedMode: GuidedMode;
    fontStyle: FontStyle;
    theme: 'light' | 'dark' | 'sepia' | 'oled';
    font: 'inter' | 'serif' | 'mono';
    fontSize: number;
    isReadingLightOn?: boolean;
}

export interface Article {
    title: string;
    content: string; // HTML
    textContent: string; // Plain Text
    byline?: string;
    siteName?: string;
    url?: string;
}
