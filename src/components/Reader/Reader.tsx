import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, BookOpen, AlignJustify, Layers } from 'lucide-react';
import { RSVPChunkingService } from '../../calcs/chunking';
import { TimingEngine } from '../../calcs/timing';
import { GuidedReadingEngine } from '../../calcs/guided-reading';
import type { RSVPChunk, ReaderConfig, Article, ReaderMode } from '../../types';
import { ReaderContent } from './ReaderContent';
import { ReaderControls } from './ReaderControls';
import { SettingsPanel } from './SettingsPanel';
import { AuthService } from '../../services/auth';
import { BRAND_LOGO_DATA_URI } from '../../constants/brand-logo';

interface ReaderProps {
    article: Article | null;
    isOpen: boolean;
    onClose: () => void;
    initialConfig?: Partial<ReaderConfig>;
}

const MODE_TABS: { id: ReaderMode; label: string; Icon: React.FC<{ className?: string }> }[] = [
    { id: 'rsvp', label: 'RSVP', Icon: Zap },
    { id: 'guided', label: 'Guided', Icon: BookOpen },
    { id: 'chunk', label: 'Chunk', Icon: Layers },
    { id: 'scroll', label: 'Scroll', Icon: AlignJustify },
];

const FONT_CLASS_MAP = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
} as const;

interface ChunkCharRange {
    start: number;
    end: number;
}

const getArticleText = (article: Article | null): string => article?.textContent || article?.content || '';

const buildChunkCharRanges = (text: string, chunks: RSVPChunk[]): ChunkCharRange[] => {
    if (!text || chunks.length === 0) return [];

    const tokenMatches = Array.from(text.matchAll(/\S+/g));
    if (tokenMatches.length === 0) return [];

    const ranges: ChunkCharRange[] = [];
    let tokenCursor = 0;

    for (const chunk of chunks) {
        const chunkWordCount = Math.max(1, chunk.wordCount || chunk.text.split(/\s+/).filter(Boolean).length);
        const startToken = tokenMatches[tokenCursor];
        const endToken = tokenMatches[Math.min(tokenCursor + chunkWordCount - 1, tokenMatches.length - 1)];
        if (!startToken || !endToken || startToken.index === undefined || endToken.index === undefined) break;

        ranges.push({
            start: startToken.index,
            end: endToken.index + endToken[0].length,
        });

        tokenCursor += chunkWordCount;
        if (tokenCursor >= tokenMatches.length) break;
    }

    return ranges;
};

const getChunkIndexForChar = (charIndex: number, ranges: ChunkCharRange[]): number => {
    if (ranges.length === 0) return 0;
    if (charIndex <= ranges[0].start) return 0;

    let left = 0;
    let right = ranges.length - 1;
    let result = ranges.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const range = ranges[mid];
        if (charIndex < range.start) {
            result = mid;
            right = mid - 1;
        } else if (charIndex >= range.end) {
            left = mid + 1;
        } else {
            return mid;
        }
    }

    return Math.min(result, ranges.length - 1);
};

export const Reader: React.FC<ReaderProps> = ({ article, isOpen, onClose, initialConfig }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const [config, setConfig] = useState<ReaderConfig>({
        wpm: 300,
        mode: 'rsvp',
        rsvpMode: 'phrase',
        guidedMode: 'wordByWord',
        fontStyle: 'normal',
        theme: 'light',
        isReadingLightOn: false,
        font: 'sans',
        fontSize: 24,
        lineHeight: 1.7,
        wordSpacing: 0,
        ttsEnabled: false,
        ttsRate: 1.0,
        ttsVoiceURI: '',
        ...initialConfig,
    });

    // RSVP state
    const [chunks, setChunks] = useState<RSVPChunk[]>([]);
    const [currentChunkIndex, setCurrentChunkIndex] = useState(0);

    // Guided reading state
    const [charPosition, setCharPosition] = useState(0);

    // Chunk reading state
    const [chunkSentences, setChunkSentences] = useState<string[]>([]);
    const [currentSentenceIdx, setCurrentSentenceIdx] = useState(0);

    // TTS state
    const [ttsVoices, setTtsVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [ttsPlaying, setTtsPlaying] = useState(false);
    const [ttsBoundarySyncActive, setTtsBoundarySyncActive] = useState(false);
    const ttsUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    const rsvpChunkRangesRef = useRef<ChunkCharRange[]>([]);

    // ── TTS: load voices ──
    useEffect(() => {
        const loadVoices = () => {
            const voices = window.speechSynthesis.getVoices();
            setTtsVoices(voices);
            if (voices.length > 0 && !config.ttsVoiceURI) {
                const preferred = voices.find(v => v.lang.startsWith('en') && v.localService) || voices[0];
                setConfig(prev => ({ ...prev, ttsVoiceURI: preferred.voiceURI }));
            }
        };
        loadVoices();
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
        return () => {
            window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
            window.speechSynthesis.cancel();
        };
    }, []);

    // ── TTS: stop when reader closes ──
    useEffect(() => {
        if (!isOpen) {
            window.speechSynthesis.cancel();
            setTtsPlaying(false);
        }
    }, [isOpen]);

    // ── TTS controls ──
    const startTTS = useCallback(() => {
        if (!article) return;
        window.speechSynthesis.cancel();
        setTtsBoundarySyncActive(false);
        const text = getArticleText(article);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = config.ttsRate;
        if (config.ttsVoiceURI) {
            const voice = ttsVoices.find(v => v.voiceURI === config.ttsVoiceURI);
            if (voice) utterance.voice = voice;
        }
        utterance.onstart = () => setTtsPlaying(true);
        utterance.onboundary = (event: SpeechSynthesisEvent) => {
            if (typeof event.charIndex !== 'number' || event.charIndex < 0) return;
            if (config.mode !== 'rsvp' || chunks.length === 0) return;

            setTtsBoundarySyncActive(true);
            const nextChunkIdx = getChunkIndexForChar(event.charIndex, rsvpChunkRangesRef.current);
            setCurrentChunkIndex(nextChunkIdx);
        };
        utterance.onend = () => {
            setTtsPlaying(false);
            setTtsBoundarySyncActive(false);
            if (config.mode === 'rsvp' && chunks.length > 0) {
                setCurrentChunkIndex(chunks.length - 1);
                setIsPlaying(false);
            }
        };
        utterance.onpause = () => setTtsPlaying(false);
        utterance.onresume = () => setTtsPlaying(true);
        ttsUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    }, [article, config.ttsRate, config.ttsVoiceURI, config.mode, ttsVoices, chunks.length]);

    const toggleTTS = useCallback(() => {
        if (!config.ttsEnabled) {
            setConfig(prev => ({ ...prev, ttsEnabled: true }));
            startTTS();
        } else if (ttsPlaying) {
            window.speechSynthesis.pause();
            setTtsPlaying(false);
        } else {
            window.speechSynthesis.resume();
            setTtsPlaying(true);
        }
    }, [config.ttsEnabled, ttsPlaying, startTTS]);

    const stopTTS = useCallback(() => {
        window.speechSynthesis.cancel();
        setTtsPlaying(false);
        setTtsBoundarySyncActive(false);
        setConfig(prev => ({ ...prev, ttsEnabled: false }));
    }, []);
    // Keep TTS internals wired but hidden from the current UI iteration.
    void toggleTTS;
    void stopTTS;

    const buildRSVPChunks = useCallback((text: string) => {
        if (config.rsvpMode === 'line') {
            return RSVPChunkingService.chunkIntoLines(text, {
                width: window.innerWidth,
                height: window.innerHeight,
                fontSize: config.fontSize,
            });
        }

        if (config.rsvpMode === 'word') {
            return RSVPChunkingService.chunkIntoWords(text);
        }

        return RSVPChunkingService.chunkIntoPhrases(text);
    }, [config.rsvpMode, config.fontSize]);

    // ── Preparation: build chunks when article/mode changes ──
    useEffect(() => {
        if (!isOpen || !article) {
            setIsPlaying(false);
            return;
        }
        prepareReader(article.textContent || article.content);
    }, [isOpen, article]);

    const prepareReader = (text: string) => {
        const { mode } = config;
        if (mode === 'rsvp') {
            setChunks(buildRSVPChunks(text));
            setCurrentChunkIndex(0);
        } else if (mode === 'chunk') {
            setChunkSentences(RSVPChunkingService.chunkBySentence(text));
            setCurrentSentenceIdx(0);
        } else {
            setCharPosition(0);
        }
        setIsPlaying(false);
    };

    // Re-prepare when mode or RSVP style changes
    useEffect(() => {
        if (!article || !isOpen) return;
        const text = getArticleText(article);
        if (config.mode === 'rsvp') {
            setChunks(buildRSVPChunks(text));
            setCurrentChunkIndex(0);
        } else if (config.mode === 'chunk') {
            if (chunkSentences.length === 0) {
                setChunkSentences(RSVPChunkingService.chunkBySentence(text));
                setCurrentSentenceIdx(0);
            }
        }
    }, [config.mode, config.rsvpMode, config.fontSize, article, isOpen, buildRSVPChunks]);

    // Build char-range map used to sync RSVP display with live TTS boundary events.
    useEffect(() => {
        if (!article || config.mode !== 'rsvp' || chunks.length === 0) {
            rsvpChunkRangesRef.current = [];
            return;
        }
        rsvpChunkRangesRef.current = buildChunkCharRanges(getArticleText(article), chunks);
    }, [article, config.mode, chunks]);

    // ── RSVP timer ──
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const ttsIsDrivingRsvp = config.mode === 'rsvp' && config.ttsEnabled && ttsPlaying && ttsBoundarySyncActive;
        if (config.mode === 'rsvp' && isPlaying && currentChunkIndex < chunks.length && !ttsIsDrivingRsvp) {
            const chunk = chunks[currentChunkIndex];
            const delay = TimingEngine.calculateDisplayTime(chunk, config.wpm, config.rsvpMode);
            timer = setTimeout(() => setCurrentChunkIndex(prev => prev + 1), delay);
        } else if (config.mode === 'rsvp' && currentChunkIndex >= chunks.length && chunks.length > 0) {
            setIsPlaying(false);
        }
        return () => clearTimeout(timer);
    }, [isPlaying, currentChunkIndex, chunks, config.wpm, config.mode, config.rsvpMode, config.ttsEnabled, ttsPlaying, ttsBoundarySyncActive]);

    // ── Guided reading timer ──
    useEffect(() => {
        let intervalTimer: ReturnType<typeof setInterval>;
        if (config.mode === 'guided' && isPlaying && article) {
            const interval = GuidedReadingEngine.calculateInterval(config.wpm, config.guidedMode);
            intervalTimer = setInterval(() => {
                const chars = GuidedReadingEngine.calculateCharsToAdvance(config.wpm, interval);
                setCharPosition(prev => {
                    const next = prev + chars;
                    if (next >= article.textContent.length) {
                        setIsPlaying(false);
                        return article.textContent.length;
                    }
                    return next;
                });
            }, interval);
        }
        return () => clearInterval(intervalTimer);
    }, [isPlaying, config.mode, config.guidedMode, config.wpm, article]);

    // ── Chunk auto-advance timer ──
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (config.mode === 'chunk' && isPlaying && currentSentenceIdx < chunkSentences.length) {
            const sentence = chunkSentences[currentSentenceIdx];
            const wordCount = sentence.split(/\s+/).filter(Boolean).length;
            const delay = Math.max(800, (wordCount / config.wpm) * 60 * 1000);
            timer = setTimeout(() => {
                setCurrentSentenceIdx(prev => {
                    if (prev + 1 >= chunkSentences.length) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, delay);
        }
        return () => clearTimeout(timer);
    }, [isPlaying, currentSentenceIdx, chunkSentences, config.wpm, config.mode]);

    // ── Keyboard shortcuts ──
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === ' ' && e.target === document.body) {
                e.preventDefault();
                if (config.mode !== 'scroll') setIsPlaying(p => !p);
            } else if (e.key === 'ArrowRight' && config.mode === 'chunk') {
                e.preventDefault();
                setCurrentSentenceIdx(p => Math.min(p + 1, chunkSentences.length - 1));
            } else if (e.key === 'ArrowLeft' && config.mode === 'chunk') {
                e.preventDefault();
                setCurrentSentenceIdx(p => Math.max(p - 1, 0));
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [config.mode, chunkSentences.length, onClose]);

    // ── Theme ──
    const getThemeClasses = () => {
        switch (config.theme) {
            case 'dark': return 'bg-slate-900 text-slate-100';
            case 'sepia': return 'bg-[#f5edd6] text-slate-800';
            case 'oled': return 'bg-black text-gray-100';
            default: return 'bg-white text-slate-900';
        }
    };

    const getBorderClass = () => {
        switch (config.theme) {
            case 'dark': return 'border-white/10';
            case 'oled': return 'border-white/5';
            default: return 'border-slate-200/80';
        }
    };

    const handleRestart = () => {
        setCurrentChunkIndex(0);
        setCharPosition(0);
        setCurrentSentenceIdx(0);
        setIsPlaying(false);
    };

    const handleChangeWpm = async (wpm: number) => {
        const limit = await AuthService.getLimit('wpm');
        if (wpm > limit) {
            setConfig(prev => ({ ...prev, wpm: limit }));
            alert(`Free plan is limited to ${limit} WPM. Upgrade to go faster!`);
        } else {
            setConfig(prev => ({ ...prev, wpm }));
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`fixed inset-0 z-[99999] flex flex-col ${FONT_CLASS_MAP[config.font]} ${getThemeClasses()}`}
                    style={{ fontSize: config.fontSize, lineHeight: config.lineHeight }}
                >
                    {/* ── Top bar ── */}
                    <div className={`flex items-center gap-3 px-5 py-3 border-b ${getBorderClass()} flex-shrink-0`}>
                        {/* Logo */}
                        <img src={BRAND_LOGO_DATA_URI} alt="ReadFast" className="w-6 h-6 rounded-md object-cover opacity-80" />

                        <div className="flex-1" />

                        {/* Mode tabs */}
                        <div className={`flex items-center gap-0.5 rounded-lg p-1 ${config.theme === 'dark' || config.theme === 'oled' ? 'bg-white/10' : 'bg-slate-100'}`}>
                            {MODE_TABS.map(({ id, label, Icon }) => {
                                const isActive = config.mode === id;
                                return (
                                    <button
                                        key={id}
                                        onClick={() => {
                                            setConfig(prev => ({
                                                ...prev,
                                                mode: id,
                                                ...(id === 'scroll' ? { fontStyle: 'bionic' } : {}),
                                            }));
                                            setIsPlaying(false);
                                            if (article) {
                                                const text = article.textContent || article.content;
                                                if (id === 'rsvp') {
                                                    setChunks(buildRSVPChunks(text));
                                                    setCurrentChunkIndex(0);
                                                } else if (id === 'chunk') {
                                                    setChunkSentences(RSVPChunkingService.chunkBySentence(text));
                                                    setCurrentSentenceIdx(0);
                                                } else if (id === 'guided') {
                                                    setCharPosition(0);
                                                }
                                            }
                                        }}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${isActive
                                            ? config.theme === 'dark' || config.theme === 'oled'
                                                ? 'bg-white text-slate-900'
                                                : 'bg-white text-slate-900 shadow-sm'
                                            : config.theme === 'dark' || config.theme === 'oled'
                                                ? 'text-white/50 hover:text-white/80'
                                                : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                        title={label}
                                    >
                                        <Icon className="w-3 h-3" />
                                        <span className="hidden sm:inline">{label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Close */}
                        <button
                            onClick={onClose}
                            className={`p-1.5 rounded-full transition-colors ml-1 ${config.theme === 'dark' || config.theme === 'oled'
                                ? 'hover:bg-white/10 text-white/60 hover:text-white'
                                : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
                                }`}
                            title="Close (Esc)"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* ── Content ── */}
                    <ReaderContent
                        config={config}
                        article={article}
                        chunks={chunks}
                        currentChunkIndex={currentChunkIndex}
                        charPosition={charPosition}
                        chunkSentences={chunkSentences}
                        currentSentenceIdx={currentSentenceIdx}
                        onPrevSentence={() => setCurrentSentenceIdx(p => Math.max(p - 1, 0))}
                        onNextSentence={() => setCurrentSentenceIdx(p => Math.min(p + 1, chunkSentences.length - 1))}
                        onTogglePlay={() => setIsPlaying(p => !p)}
                        canTogglePlay={config.mode !== 'scroll'}
                    />

                    {/* ── Controls ── */}
                    <ReaderControls
                        isPlaying={isPlaying}
                        config={config}
                        onTogglePlay={() => setIsPlaying(p => !p)}
                        onRestart={handleRestart}
                        onChangeWpm={handleChangeWpm}
                        onToggleSettings={() => setShowSettings(p => !p)}
                    />

                    {/* ── Settings Panel ── */}
                    <AnimatePresence>
                        {showSettings && (
                            <SettingsPanel
                                config={config}
                                onUpdateConfig={updates => setConfig(prev => ({ ...prev, ...updates }))}
                                onClose={() => setShowSettings(false)}
                            />
                        )}
                    </AnimatePresence>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
