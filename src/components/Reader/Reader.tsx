import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Layout } from 'lucide-react';
import { RSVPChunkingService } from '../../calcs/chunking';
import { TimingEngine } from '../../calcs/timing';
import { GuidedReadingEngine } from '../../calcs/guided-reading';
import type { RSVPChunk, ReaderConfig, Article, ReaderMode } from '../../types';
import { ReaderContent } from './ReaderContent';
import { ReaderControls } from './ReaderControls';
import { SettingsPanel } from './SettingsPanel';
import { AuthService } from '../../services/auth';

interface ReaderProps {
    article: Article | null;
    isOpen: boolean;
    onClose: () => void;
    initialConfig?: Partial<ReaderConfig>;
}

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
        font: 'inter',
        fontSize: 24,
        ...initialConfig
    });

    // RSVP State
    const [chunks, setChunks] = useState<RSVPChunk[]>([]);
    const [currentChunkIndex, setCurrentChunkIndex] = useState(0);

    // Guided Reading State
    const [charPosition, setCharPosition] = useState(0);

    // Preparation
    useEffect(() => {
        if (isOpen && article) {
            prepareReader(article.textContent || article.content);
        } else {
            setIsPlaying(false);
        }
    }, [isOpen, article]);

    const prepareReader = (text: string) => {
        if (config.mode === 'rsvp') {
            const newChunks = RSVPChunkingService.chunkIntoPhrases(text);
            setChunks(newChunks);
            setCurrentChunkIndex(0);
        } else {
            setCharPosition(0);
        }
        setIsPlaying(true);
    };

    // Re-prepare when mode changes
    useEffect(() => {
        if (article && isOpen) {
            if (config.mode === 'rsvp' && chunks.length === 0) {
                const newChunks = RSVPChunkingService.chunkIntoPhrases(article.textContent);
                setChunks(newChunks);
            }
        }
    }, [config.mode, article, chunks.length, isOpen]);

    // RSVP Timer Logic
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (config.mode === 'rsvp' && isPlaying && currentChunkIndex < chunks.length) {
            const chunk = chunks[currentChunkIndex];
            const delay = TimingEngine.calculateDisplayTime(
                chunk,
                config.wpm,
                config.rsvpMode
            );

            timer = setTimeout(() => {
                setCurrentChunkIndex(prev => prev + 1);
            }, delay);
        } else if (currentChunkIndex >= chunks.length && config.mode === 'rsvp') {
            setIsPlaying(false);
        }
        return () => clearTimeout(timer);
    }, [isPlaying, currentChunkIndex, chunks, config.wpm, config.mode, config.rsvpMode]);

    // Guided Reading Timer Logic
    useEffect(() => {
        let intervalTimer: NodeJS.Timeout;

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

    // Theme Classes
    const getThemeClasses = () => {
        switch (config.theme) {
            case 'dark': return 'bg-slate-900 text-white';
            case 'sepia': return 'bg-[#f4ecd8] text-slate-900';
            case 'oled': return 'bg-black text-gray-100';
            default: return 'bg-white/95 text-slate-900';
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`fixed inset-0 z-[99999] backdrop-blur-sm flex flex-col font-${config.font} ${getThemeClasses()}`}
                >
                    {/* Toolbar */}
                    <div className="flex items-center justify-between p-4 border-b border-slate-200/10">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => {
                                    const modes: ReaderMode[] = ['scroll', 'rsvp', 'guided'];
                                    const nextIndex = (modes.indexOf(config.mode) + 1) % modes.length;
                                    setConfig(prev => ({ ...prev, mode: modes[nextIndex] }));
                                }}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/10 text-blue-600 font-medium text-sm hover:bg-blue-200/20 transition-colors border border-blue-200/20"
                            >
                                <Layout className="w-4 h-4" />
                                {config.mode === 'rsvp' ? 'RSVP' : config.mode === 'guided' ? 'Guided' : 'Scroll'}
                            </button>
                            <h2 className="font-semibold truncate max-w-md opacity-80">{article?.title || 'Reading...'}</h2>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100/10 rounded-full opacity-60 hover:opacity-100">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Content */}
                    <ReaderContent
                        config={config}
                        article={article}
                        chunks={chunks}
                        currentChunkIndex={currentChunkIndex}
                        charPosition={charPosition}
                    />

                    {/* Controls */}
                    <ReaderControls
                        isPlaying={isPlaying}
                        config={config}
                        onTogglePlay={() => setIsPlaying(!isPlaying)}
                        onRestart={() => {
                            setCurrentChunkIndex(0);
                            setCharPosition(0);
                        }}
                        onChangeWpm={async (wpm) => {
                            const limit = await AuthService.getLimit('wpm');
                            if (wpm > limit) {
                                // Optionally show upgrade prompt
                                // For now just cap it
                                setConfig(prev => ({ ...prev, wpm: limit }));
                                alert(`Free plan is limited to ${limit} WPM. Upgrade to go faster!`);
                            } else {
                                setConfig(prev => ({ ...prev, wpm }));
                            }
                        }}
                        onToggleSettings={() => setShowSettings(!showSettings)}
                    />

                    {/* Settings Panel */}
                    {showSettings && (
                        <SettingsPanel
                            config={config}
                            onUpdateConfig={(updates) => setConfig(prev => ({ ...prev, ...updates }))}
                            onClose={() => setShowSettings(false)}
                        />
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};
