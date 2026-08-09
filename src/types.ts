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

export type ReaderMode = 'scroll' | 'rsvp' | 'guided' | 'chunk';
export type RSVPMode = 'phrase' | 'line' | 'word';
export type GuidedMode = 'wordByWord' | 'sentence' | 'off';
export type FontStyle = 'normal' | 'bionic' | 'half-bold';
export type FontFamily = 'sans' | 'serif' | 'mono';

export interface ReaderConfig {
    wpm: number;
    mode: ReaderMode;
    rsvpMode: RSVPMode;
    guidedMode: GuidedMode;
    fontStyle: FontStyle;
    theme: 'light' | 'dark' | 'sepia' | 'oled';
    font: FontFamily;
    fontSize: number;
    lineHeight: number;
    wordSpacing: number;
    isReadingLightOn?: boolean;
    ttsEnabled: boolean;
    ttsRate: number;
    ttsVoiceURI: string;
}

export interface Article {
    title: string;
    content: string;
    textContent: string;
    byline?: string;
    siteName?: string;
    url?: string;
}
