import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, Settings, RotateCcw } from 'lucide-react';
import { RSVPChunkingService } from '../calcs/chunking';
import type { RSVPChunk } from '../types';

const ReaderOverlay: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [wpm, _setWpm] = useState(300);
    const [chunks, setChunks] = useState<RSVPChunk[]>([]);
    const [currentChunkIndex, setCurrentChunkIndex] = useState(0);

    // Listen for messages from background/content script
    useEffect(() => {
        const handleMessage = (request: any, _sender: any, _sendResponse: any) => {
            if (request.action === 'TOGGLE_READER') {
                setIsOpen(prev => {
                    const newIsOpen = !prev;
                    // Also extract text afresh when opening
                    if (newIsOpen) { // If we are opening
                        const article = document.body.innerText;
                        const newChunks = RSVPChunkingService.chunkIntoPhrases(article);
                        setChunks(newChunks);
                        setCurrentChunkIndex(0);
                    }
                    return newIsOpen;
                });
            } else if (request.action === 'READ_SELECTION') {
                setIsOpen(true);
                if (request.text) {
                    const newChunks = RSVPChunkingService.chunkIntoPhrases(request.text);
                    setChunks(newChunks);
                    setCurrentChunkIndex(0);
                }
            }
        };

        chrome.runtime.onMessage.addListener(handleMessage);
        return () => chrome.runtime.onMessage.removeListener(handleMessage);
    }, []); // Empty dependency array as handleMessage uses functional update for setIsOpen

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && currentChunkIndex < chunks.length) {
            const baseDelay = 60000 / wpm;
            const chunk = chunks[currentChunkIndex];
            const delay = baseDelay * chunk.pauseMultiplier;

            interval = setTimeout(() => {
                setCurrentChunkIndex((prev) => prev + 1);
            }, delay);
        } else if (currentChunkIndex >= chunks.length) {
            setIsPlaying(false);
        }

        return () => clearTimeout(interval);
    }, [isPlaying, currentChunkIndex, wpm, chunks]);

    if (!isOpen) return null; // Or use visibility hidden

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[99999] bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center"
                >
                    {/* Close Button */}
                    <button
                        onClick={() => setIsOpen(false)}
                        className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 transition-colors"
                    >
                        <X className="w-6 h-6 text-slate-500" />
                    </button>

                    {/* RSVP Display */}
                    <div className="flex-1 flex items-center justify-center w-full max-w-4xl px-4">
                        <div className="text-center">
                            <h1 className="text-6xl md:text-8xl font-bold text-slate-900 tracking-tight leading-tight min-h-[1.5em] transition-all duration-100">
                                {chunks[currentChunkIndex]?.text || "Ready"}
                            </h1>
                            {/* Context / Progress Bar could go here */}
                            <div className="mt-8 h-1 w-64 bg-slate-200 rounded-full mx-auto overflow-hidden">
                                <motion.div
                                    className="h-full bg-blue-600"
                                    style={{ width: `${(currentChunkIndex / chunks.length) * 100}% ` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="mb-12 flex items-center gap-6 bg-white shadow-xl border border-slate-200/50 px-8 py-4 rounded-full">
                        <button
                            onClick={() => setCurrentChunkIndex(0)}
                            className="p-3 text-slate-400 hover:text-blue-600 transition-colors"
                        >
                            <RotateCcw className="w-5 h-5" />
                        </button>

                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="p-4 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-transform active:scale-95 shadow-lg shadow-blue-600/20"
                        >
                            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current pl-1" />}
                        </button>

                        <div className="flex flex-col items-center gap-1 min-w-[140px]">
                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Speed: {wpm} WPM</span>
                            <input
                                type="range"
                                min="100"
                                max="1000"
                                step="50"
                                value={wpm}
                                onChange={(e) => _setWpm(Number(e.target.value))}
                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                        </div>

                        <button className="p-3 text-slate-400 hover:text-slate-700 transition-colors">
                            <Settings className="w-5 h-5" />
                        </button>
                    </div>

                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ReaderOverlay;
