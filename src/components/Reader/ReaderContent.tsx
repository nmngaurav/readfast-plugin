import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { RSVPChunk, ReaderConfig, Article } from '../../types';
import { TextTransformer } from '../../utils/text-transformer';

interface ReaderContentProps {
    config: ReaderConfig;
    article: Article | null;
    chunks: RSVPChunk[];
    currentChunkIndex: number;
    charPosition: number;
    chunkSentences: string[];
    currentSentenceIdx: number;
    onPrevSentence: () => void;
    onNextSentence: () => void;
    onTogglePlay: () => void;
    canTogglePlay: boolean;
}

const isDark = (theme: string) => theme === 'dark' || theme === 'oled';

export const ReaderContent: React.FC<ReaderContentProps> = ({
    config,
    article,
    chunks,
    currentChunkIndex,
    charPosition,
    chunkSentences,
    currentSentenceIdx,
    onPrevSentence,
    onNextSentence,
    onTogglePlay,
    canTogglePlay,
}) => {
    const dark = isDark(config.theme);
    const guidedContainerRef = useRef<HTMLDivElement | null>(null);
    const guidedCursorRef = useRef<HTMLSpanElement | null>(null);

    useEffect(() => {
        if (config.mode !== 'guided') return;

        const container = guidedContainerRef.current;
        const cursor = guidedCursorRef.current;
        if (!container || !cursor) return;

        const containerRect = container.getBoundingClientRect();
        const cursorRect = cursor.getBoundingClientRect();

        const lowerThreshold = containerRect.top + containerRect.height * 0.72;
        const upperThreshold = containerRect.top + containerRect.height * 0.28;

        // Keep the guided cursor in a comfortable reading band.
        if (cursorRect.bottom > lowerThreshold || cursorRect.top < upperThreshold) {
            const offsetTop = cursor.offsetTop - container.clientHeight * 0.35;
            container.scrollTo({
                top: Math.max(0, offsetTop),
                behavior: 'smooth',
            });
        }
    }, [charPosition, config.mode]);

    const progress =
        config.mode === 'rsvp' && chunks.length > 0
            ? (currentChunkIndex / chunks.length) * 100
            : config.mode === 'chunk' && chunkSentences.length > 0
                ? ((currentSentenceIdx + 1) / chunkSentences.length) * 100
                : config.mode === 'guided' && article
                    ? (charPosition / article.textContent.length) * 100
                    : 0;

    const wordSpacingStyle = { wordSpacing: `${config.wordSpacing}em` };

    // ── RSVP View ──
    if (config.mode === 'rsvp') {
        const currentChunk = chunks[currentChunkIndex];
        return (
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="px-8 pt-3">
                    <div className="flex items-center gap-3">
                        <div className={`h-0.5 flex-1 ${dark ? 'bg-white/10' : 'bg-slate-100'}`}>
                            <motion.div
                                className={`h-full ${dark ? 'bg-white/80' : 'bg-slate-800'}`}
                                animate={{ width: `${progress}%` }}
                                transition={{ ease: 'linear', duration: 0.15 }}
                            />
                        </div>
                        <div className={`text-sm font-semibold tabular-nums ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                            {Math.round(progress)}%
                        </div>
                    </div>
                </div>
                <div
                    className={`flex-1 flex items-center justify-center px-8 ${canTogglePlay ? 'cursor-pointer' : ''}`}
                    onClick={() => {
                        if (canTogglePlay) onTogglePlay();
                    }}
                    title={canTogglePlay ? 'Play/Pause' : undefined}
                >
                    <div className="w-full max-w-3xl text-center relative">
                        {/* ORP focal guide */}
                        <div className={`absolute left-1/2 -translate-x-1/2 -top-16 text-[11px] font-medium tracking-widest uppercase ${dark ? 'text-white/20' : 'text-slate-300'}`}>
                            Focus here
                        </div>
                        <div className={`absolute left-1/2 -translate-x-1/2 -top-9 text-base ${dark ? 'text-red-400/70' : 'text-red-500/60'}`}>
                            ↓
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.h1
                                key={currentChunkIndex}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.08 }}
                                className="font-bold tracking-tight leading-tight"
                                style={{ fontSize: Math.max(config.fontSize * 2.2, 48), ...wordSpacingStyle }}
                            >
                                {currentChunk?.text || (chunks.length === 0 ? 'Loading…' : 'Done')}
                            </motion.h1>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        );
    }

    // ── Chunk Reading View ──
    if (config.mode === 'chunk') {
        const sentence = chunkSentences[currentSentenceIdx] || '';
        const nextSentence = chunkSentences[currentSentenceIdx + 1];
        const atStart = currentSentenceIdx === 0;
        const atEnd = currentSentenceIdx >= chunkSentences.length - 1;

        return (
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className={`h-0.5 w-full ${dark ? 'bg-white/10' : 'bg-slate-100'}`}>
                    <motion.div
                        className={`h-full ${dark ? 'bg-white/80' : 'bg-slate-800'}`}
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: 'linear', duration: 0.15 }}
                    />
                </div>
                <div className="flex-1 flex flex-col items-center justify-center px-8 py-8 gap-6">
                    {/* Counter */}
                    <div className={`text-xs font-medium tracking-widest uppercase ${dark ? 'text-white/30' : 'text-slate-400'}`}>
                        {chunkSentences.length > 0
                            ? `${currentSentenceIdx + 1} / ${chunkSentences.length}`
                            : 'Loading…'}
                    </div>

                    {/* Current sentence */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSentenceIdx}
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.15 }}
                            className={`max-w-2xl w-full text-center max-h-[46vh] overflow-y-auto px-2 ${canTogglePlay ? 'cursor-pointer' : ''}`}
                            onClick={() => {
                                if (canTogglePlay) onTogglePlay();
                            }}
                        >
                            <p
                                className="font-medium leading-relaxed"
                                style={{ fontSize: Math.min(config.fontSize * 1.2, 42), ...wordSpacingStyle }}
                            >
                                {TextTransformer.transform(sentence, config.fontStyle)}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    {/* Next sentence preview */}
                    {nextSentence && (
                        <p
                            className={`max-w-xl text-center text-sm leading-relaxed transition-opacity duration-300 ${dark ? 'text-white/20' : 'text-slate-300'}`}
                            style={wordSpacingStyle}
                        >
                            {nextSentence.length > 120 ? nextSentence.slice(0, 120) + '…' : nextSentence}
                        </p>
                    )}

                    {/* Navigation */}
                    <div className="flex items-center gap-4 mt-2">
                        <button
                            onClick={onPrevSentence}
                            disabled={atStart}
                            className={`p-3 rounded-full border transition-all disabled:opacity-25 ${dark
                                ? 'border-white/20 hover:bg-white/10 text-white'
                                : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                }`}
                            title="Previous (←)"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={onNextSentence}
                            disabled={atEnd}
                            className={`p-3 rounded-full transition-all disabled:opacity-25 ${dark
                                ? 'bg-white/15 hover:bg-white/25 text-white'
                                : 'bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/20'
                                }`}
                            title="Next (→)"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                    <p className={`text-[11px] ${dark ? 'text-white/20' : 'text-slate-300'}`}>
                        Use ← → arrow keys or Space to auto-advance
                    </p>
                </div>
            </div>
        );
    }

    // ── Scroll View ──
    if (config.mode === 'scroll') {
        return (
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto px-8 py-10">
                    <div
                        className={`leading-relaxed ${dark ? 'text-white/80' : 'text-slate-700'}`}
                        style={{ fontSize: config.fontSize, lineHeight: config.lineHeight, ...wordSpacingStyle }}
                    >
                        {article?.textContent.split('\n\n').filter(p => p.trim()).map((para, i) => (
                            <p key={i} className="mb-5">
                                {TextTransformer.transform(para, config.fontStyle)}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // ── Guided Reading View ──
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className={`h-0.5 w-full ${dark ? 'bg-white/10' : 'bg-slate-100'}`}>
                <motion.div
                    className={`h-full ${dark ? 'bg-white/80' : 'bg-slate-800'}`}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: 'linear', duration: 0.15 }}
                />
            </div>
            <div ref={guidedContainerRef} className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto px-8 py-10">
                    <p
                        className={`leading-relaxed whitespace-pre-wrap ${canTogglePlay ? 'cursor-pointer' : ''}`}
                        style={{ fontSize: config.fontSize, lineHeight: config.lineHeight, ...wordSpacingStyle }}
                        onClick={() => {
                            if (canTogglePlay) onTogglePlay();
                        }}
                    >
                        <span className={dark ? 'text-white' : 'text-slate-900'}>
                            {TextTransformer.transform(
                                article?.textContent.slice(0, charPosition) || '',
                                config.fontStyle
                            )}
                        </span>
                        <span
                            ref={guidedCursorRef}
                            aria-hidden="true"
                            className="inline-block w-px h-[1em] align-middle opacity-0"
                        />
                        <span className={dark ? 'text-white/20' : 'text-slate-300'}>
                            {TextTransformer.transform(
                                article?.textContent.slice(charPosition) || '',
                                config.fontStyle
                            )}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};
