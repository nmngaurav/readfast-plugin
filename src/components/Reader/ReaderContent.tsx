import React from 'react';
import { motion } from 'framer-motion';
import type { RSVPChunk, ReaderConfig, Article } from '../../types';
import { TextTransformer } from '../../utils/text-transformer';

interface ReaderContentProps {
    config: ReaderConfig;
    article: Article | null;
    chunks: RSVPChunk[];
    currentChunkIndex: number;
    charPosition: number;
}

export const ReaderContent: React.FC<ReaderContentProps> = ({
    config,
    article,
    chunks,
    currentChunkIndex,
    charPosition
}) => {
    // RSVP View
    if (config.mode === 'rsvp') {
        const currentChunk = chunks[currentChunkIndex];
        const progress = chunks.length > 0 ? (currentChunkIndex / chunks.length) * 100 : 0;

        return (
            <div className="flex-1 overflow-hidden relative flex items-center justify-center">
                <div className="text-center w-full max-w-4xl px-8">
                    <h1 className="text-6xl md:text-8xl font-bold text-slate-900 tracking-tight leading-tight min-h-[1.5em] transition-all duration-100">
                        {currentChunk?.text || "Ready"}
                    </h1>
                    {/* Center Indicator */}
                    <div className="mx-auto w-4 h-1 bg-red-500/50 rounded-full mt-4 mb-8" />

                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden max-w-lg mx-auto">
                        <motion.div
                            className="h-full bg-blue-600"
                            animate={{ width: `${progress}%` }}
                            transition={{ ease: "linear", duration: 0.1 }}
                        />
                    </div>
                    <p className="text-sm text-slate-400 mt-2">
                        {Math.round(progress)}% Complete
                    </p>
                </div>
            </div>
        );
    }

    // Scroll View (New Reader Mode)
    if (config.mode === 'scroll') {
        return (
            <div className="flex-1 overflow-y-auto p-8 flex justify-center">
                <div className={`max-w-3xl w-full transition-opacity duration-300 ${config.isReadingLightOn ? 'opacity-100' : ''}`}>
                    <div className="prose prose-lg md:prose-xl max-w-none text-slate-800 leading-relaxed">
                        {article?.textContent.split('\n\n').map((para, i) => (
                            <p key={i} className="mb-6">
                                {TextTransformer.transform(para, config.fontStyle)}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Guided Reading View
    return (
        <div className="flex-1 overflow-y-auto p-8 flex justify-center">
            <div className={`max-w-3xl w-full transition-opacity duration-300 ${config.isReadingLightOn ? 'opacity-100' : ''}`}>
                <p className="text-xl md:text-2xl leading-relaxed text-slate-300 font-medium whitespace-pre-wrap">
                    <span className="text-slate-900 transition-colors duration-200">
                        {TextTransformer.transform(article?.textContent.slice(0, charPosition) || '', config.fontStyle)}
                    </span>
                    <span className="text-slate-400">
                        {TextTransformer.transform(article?.textContent.slice(charPosition) || '', config.fontStyle)}
                    </span>
                </p>
            </div>
        </div>
    );
};
