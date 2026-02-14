import React from 'react';
import { Play, Pause, RotateCcw, Settings, Type } from 'lucide-react';
import type { ReaderConfig } from '../../types';

interface ReaderControlsProps {
    isPlaying: boolean;
    config: ReaderConfig;
    onTogglePlay: () => void;
    onRestart: () => void;
    onChangeWpm: (wpm: number) => void;
    onToggleSettings: () => void;
}

export const ReaderControls: React.FC<ReaderControlsProps> = ({
    isPlaying,
    config,
    onTogglePlay,
    onRestart,
    onChangeWpm,
    onToggleSettings
}) => {
    return (
        <div className="p-6 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] flex items-center justify-center gap-8">
            <button onClick={onRestart} className="p-3 text-slate-400 hover:text-blue-600 transition-colors">
                <RotateCcw className="w-5 h-5" />
            </button>

            <button
                onClick={onTogglePlay}
                disabled={config.mode === 'scroll'}
                className={`p-4 rounded-full transition-transform active:scale-95 shadow-lg ${config.mode === 'scroll'
                    ? 'bg-slate-100 text-slate-300 shadow-none cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20'
                    }`}
            >
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current pl-1" />}
            </button>

            <div className="flex flex-col items-center gap-1 w-32">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{config.wpm} WPM</span>
                <input
                    type="range"
                    min="100"
                    max="600"
                    step="50"
                    value={config.wpm}
                    onChange={(e) => onChangeWpm(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>

            <div className="flex items-center gap-2">
                <button className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                    <Type className="w-5 h-5" />
                </button>
                <button
                    onClick={onToggleSettings}
                    className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                >
                    <Settings className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
