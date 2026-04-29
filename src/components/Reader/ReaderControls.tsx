import React from 'react';
import { Play, Pause, RotateCcw, Settings, Volume2, VolumeX, Square } from 'lucide-react';
import type { ReaderConfig } from '../../types';

interface ReaderControlsProps {
    isPlaying: boolean;
    config: ReaderConfig;
    ttsVoices: SpeechSynthesisVoice[];
    ttsPlaying: boolean;
    onTogglePlay: () => void;
    onRestart: () => void;
    onChangeWpm: (wpm: number) => void;
    onToggleSettings: () => void;
    onToggleTTS: () => void;
    onStopTTS: () => void;
    onUpdateConfig: (updates: Partial<ReaderConfig>) => void;
}

const isDark = (theme: string) => theme === 'dark' || theme === 'oled';

export const ReaderControls: React.FC<ReaderControlsProps> = ({
    isPlaying,
    config,
    ttsVoices,
    ttsPlaying,
    onTogglePlay,
    onRestart,
    onChangeWpm,
    onToggleSettings,
    onToggleTTS,
    onStopTTS,
    onUpdateConfig,
}) => {
    const dark = isDark(config.theme);
    const supportsPlay = config.mode !== 'scroll';

    const border = dark ? 'border-white/10' : 'border-slate-200';
    const bg = dark ? 'bg-slate-900' : 'bg-white';
    const textMuted = dark ? 'text-white/40' : 'text-slate-400';
    const textNormal = dark ? 'text-white/70' : 'text-slate-600';
    const hoverBg = dark ? 'hover:bg-white/10' : 'hover:bg-slate-100';

    return (
        <div className={`flex-shrink-0 border-t ${border} ${bg}`}>
            {/* ── TTS strip (visible when TTS is enabled) ── */}
            {config.ttsEnabled && (
                <div className={`flex items-center gap-3 px-5 py-2.5 border-b ${border}`}>
                    <Volume2 className={`w-4 h-4 flex-shrink-0 ${dark ? 'text-white/80' : 'text-slate-700'}`} />

                    {/* Voice selector */}
                    <select
                        value={config.ttsVoiceURI}
                        onChange={e => onUpdateConfig({ ttsVoiceURI: e.target.value })}
                        className={`text-xs flex-1 min-w-0 bg-transparent border-none outline-none cursor-pointer ${textNormal}`}
                    >
                        {ttsVoices.length === 0 && (
                            <option value="">Default voice</option>
                        )}
                        {ttsVoices.map(v => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                                {v.name} ({v.lang})
                            </option>
                        ))}
                    </select>

                    {/* TTS speed */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-xs ${textMuted}`}>{config.ttsRate.toFixed(1)}×</span>
                        <input
                            type="range"
                            min="0.5"
                            max="3"
                            step="0.1"
                            value={config.ttsRate}
                            onChange={e => onUpdateConfig({ ttsRate: Number(e.target.value) })}
                            className="w-20 h-1.5 accent-slate-700 cursor-pointer"
                        />
                    </div>

                    {/* TTS play/pause */}
                    <button
                        onClick={onToggleTTS}
                        className={`p-1.5 rounded-full transition-colors ${dark ? 'hover:bg-white/10 text-white/70' : 'hover:bg-slate-100 text-slate-600'}`}
                        title={ttsPlaying ? 'Pause speech' : 'Resume speech'}
                    >
                        {ttsPlaying
                            ? <Pause className="w-3.5 h-3.5 fill-current" />
                            : <Play className="w-3.5 h-3.5 fill-current" />}
                    </button>

                    {/* TTS stop */}
                    <button
                        onClick={onStopTTS}
                        className={`p-1.5 rounded-full transition-colors ${dark ? 'hover:bg-white/10 text-white/70' : 'hover:bg-slate-100 text-slate-500'}`}
                        title="Stop text-to-speech"
                    >
                        <Square className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}

            {/* ── Main controls ── */}
            <div className="flex items-center justify-between px-5 py-3 gap-4">
                {/* Left: restart */}
                <button
                    onClick={onRestart}
                    className={`p-2 rounded-full transition-colors ${textMuted} ${hoverBg} hover:${dark ? 'text-white/80' : 'text-slate-700'}`}
                    title="Restart"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>

                {/* Center: play/pause + wpm */}
                <div className="flex items-center gap-5 flex-1 justify-center">
                    <button
                        onClick={onTogglePlay}
                        disabled={!supportsPlay}
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-95 ${!supportsPlay
                            ? dark ? 'bg-white/5 text-white/20 cursor-not-allowed' : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                            : dark
                                ? 'bg-white text-slate-900 hover:bg-white/90 shadow-lg'
                                : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/25'
                            }`}
                        title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                    >
                        {isPlaying
                            ? <Pause className="w-5 h-5 fill-current" />
                            : <Play className="w-5 h-5 fill-current ml-0.5" />}
                    </button>

                    <div className="flex flex-col items-center gap-1 w-28">
                        <span className={`text-xs font-semibold tabular-nums ${textMuted}`}>
                            {config.wpm} <span className="font-normal">WPM</span>
                        </span>
                        <input
                            type="range"
                            min="100"
                            max="600"
                            step="25"
                            value={config.wpm}
                            onChange={e => onChangeWpm(Number(e.target.value))}
                            className="w-full h-1.5 accent-slate-700 cursor-pointer"
                        />
                        <div className={`flex justify-between w-full text-[10px] ${textMuted}`}>
                            <span>100</span>
                            <span>600</span>
                        </div>
                    </div>
                </div>

                {/* Right: TTS toggle + Settings */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={onToggleTTS}
                        className={`p-2 rounded-full transition-colors ${config.ttsEnabled
                            ? 'text-slate-800 bg-slate-100 hover:bg-slate-200'
                            : `${textMuted} ${hoverBg}`
                            }`}
                        title={config.ttsEnabled ? 'TTS on – click to toggle' : 'Enable text-to-speech'}
                    >
                        {config.ttsEnabled
                            ? <Volume2 className="w-4 h-4" />
                            : <VolumeX className="w-4 h-4" />}
                    </button>

                    <button
                        onClick={onToggleSettings}
                        className={`p-2 rounded-full transition-colors ${textMuted} ${hoverBg}`}
                        title="Settings"
                    >
                        <Settings className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
