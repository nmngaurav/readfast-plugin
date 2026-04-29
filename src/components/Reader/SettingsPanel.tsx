import React from 'react';
import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import type { ReaderConfig, RSVPMode, GuidedMode, FontFamily } from '../../types';

interface SettingsPanelProps {
    config: ReaderConfig;
    ttsVoices: SpeechSynthesisVoice[];
    onUpdateConfig: (updates: Partial<ReaderConfig>) => void;
    onClose: () => void;
}

const isDark = (theme: string) => theme === 'dark' || theme === 'oled';

const FONTS: { id: FontFamily; label: string; sample: string }[] = [
    { id: 'sans', label: 'Inter', sample: 'Aa' },
    { id: 'serif', label: 'Merriweather', sample: 'Aa' },
    { id: 'mono', label: 'Mono', sample: 'Aa' },
];

const FONT_CLASS_MAP = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
} as const;

const THEMES = [
    { id: 'light', label: 'Light', bg: 'bg-white', border: 'border-slate-200', text: 'text-slate-900' },
    { id: 'dark', label: 'Dark', bg: 'bg-slate-900', border: 'border-slate-700', text: 'text-white' },
    { id: 'sepia', label: 'Sepia', bg: 'bg-[#f5edd6]', border: 'border-amber-200', text: 'text-slate-800' },
    { id: 'oled', label: 'OLED', bg: 'bg-black', border: 'border-gray-800', text: 'text-white' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
    config,
    ttsVoices,
    onUpdateConfig,
    onClose,
}) => {
    const dark = isDark(config.theme);
    const panelBg = dark ? 'bg-slate-800 border-white/10' : 'bg-white border-slate-200';
    const labelCls = `text-[11px] font-semibold uppercase tracking-widest mb-2.5 block ${dark ? 'text-white/40' : 'text-slate-400'}`;
    const chipBase = `px-3 py-1.5 rounded-lg text-xs font-medium border transition-all`;
    const chipActive = dark
        ? 'bg-white text-slate-900 border-white'
        : 'bg-slate-100 border-slate-300 text-slate-800';
    const chipInactive = dark
        ? 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300';

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.15 }}
            className={`absolute bottom-[72px] right-4 w-80 rounded-2xl shadow-2xl border overflow-hidden z-50 ${panelBg}`}
        >
            {/* Header */}
            <div className={`flex items-center justify-between px-5 py-3.5 border-b ${dark ? 'border-white/10' : 'border-slate-100'}`}>
                <h3 className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
                    Reader Settings
                </h3>
                <button
                    onClick={onClose}
                    className={`p-1 rounded-full transition-colors ${dark ? 'hover:bg-white/10 text-white/50' : 'hover:bg-slate-100 text-slate-400'}`}
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto max-h-[70vh]">

                {/* ── Mode-specific settings ── */}
                {config.mode === 'rsvp' && (
                    <div>
                        <label className={labelCls}>RSVP Style</label>
                        <div className="flex gap-2">
                            {(['word', 'phrase', 'line'] as RSVPMode[]).map(m => (
                                <button
                                    key={m}
                                    onClick={() => onUpdateConfig({ rsvpMode: m })}
                                    className={`${chipBase} ${config.rsvpMode === m ? chipActive : chipInactive}`}
                                >
                                    {m.charAt(0).toUpperCase() + m.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {config.mode === 'guided' && (
                    <div>
                        <label className={labelCls}>Highlight Style</label>
                        <div className="flex gap-2">
                            {(['wordByWord', 'sentence'] as GuidedMode[]).map(m => (
                                <button
                                    key={m}
                                    onClick={() => onUpdateConfig({ guidedMode: m })}
                                    className={`${chipBase} ${config.guidedMode === m ? chipActive : chipInactive}`}
                                >
                                    {m === 'wordByWord' ? 'Word by word' : 'Sentence'}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Font Family ── */}
                <div>
                    <label className={labelCls}>Font Family</label>
                    <div className="flex gap-2">
                        {FONTS.map(({ id, label }) => (
                            <button
                                key={id}
                                onClick={() => onUpdateConfig({ font: id })}
                                className={`${chipBase} flex-1 ${config.font === id ? chipActive : chipInactive} ${FONT_CLASS_MAP[id]}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Font Size ── */}
                <div>
                    <label className={labelCls}>Font Size — {config.fontSize}px</label>
                    <input
                        type="range"
                        min="14"
                        max="36"
                        step="1"
                        value={config.fontSize}
                        onChange={e => onUpdateConfig({ fontSize: Number(e.target.value) })}
                        className="w-full h-1.5 accent-slate-700 cursor-pointer"
                    />
                    <div className={`flex justify-between text-[10px] mt-1 ${dark ? 'text-white/30' : 'text-slate-400'}`}>
                        <span>14px</span><span>36px</span>
                    </div>
                </div>

                {/* ── Line Height ── */}
                <div>
                    <label className={labelCls}>Line Height — {config.lineHeight.toFixed(1)}</label>
                    <input
                        type="range"
                        min="1.2"
                        max="2.4"
                        step="0.1"
                        value={config.lineHeight}
                        onChange={e => onUpdateConfig({ lineHeight: Number(e.target.value) })}
                        className="w-full h-1.5 accent-slate-700 cursor-pointer"
                    />
                    <div className={`flex justify-between text-[10px] mt-1 ${dark ? 'text-white/30' : 'text-slate-400'}`}>
                        <span>Compact</span><span>Spacious</span>
                    </div>
                </div>

                {/* ── Text Style ── */}
                <div>
                    <label className={labelCls}>Text Style</label>
                    <div className="flex gap-2">
                        {(['normal', 'bionic', 'half-bold'] as const).map(style => (
                            <button
                                key={style}
                                onClick={() => onUpdateConfig({ fontStyle: style })}
                                className={`${chipBase} flex-1 ${config.fontStyle === style ? chipActive : chipInactive}`}
                            >
                                {style === 'half-bold' ? 'Half-bold' : style.charAt(0).toUpperCase() + style.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Theme ── */}
                <div>
                    <label className={labelCls}>Theme</label>
                    <div className="grid grid-cols-4 gap-2">
                        {THEMES.map(({ id, label, bg, border, text }) => (
                            <button
                                key={id}
                                onClick={() => onUpdateConfig({ theme: id as ReaderConfig['theme'] })}
                                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all ${config.theme === id
                                    ? 'border-slate-800'
                                    : `border-transparent hover:border-slate-200`
                                    }`}
                            >
                                <div className={`w-8 h-8 rounded-full ${bg} border ${border} flex items-center justify-center`}>
                                    {config.theme === id && (
                                        <Check className={`w-3.5 h-3.5 ${text}`} />
                                    )}
                                </div>
                                <span className={`text-[10px] font-medium ${dark ? 'text-white/50' : 'text-slate-500'}`}>
                                    {label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Text-to-Speech ── */}
                <div className={`pt-3 border-t ${dark ? 'border-white/10' : 'border-slate-100'}`}>
                    <label className={labelCls}>Text to Speech</label>

                    {/* TTS toggle */}
                    <div className="flex items-center justify-between mb-3">
                        <span className={`text-xs ${dark ? 'text-white/60' : 'text-slate-600'}`}>
                            Enable TTS
                        </span>
                        <button
                            onClick={() => onUpdateConfig({ ttsEnabled: !config.ttsEnabled })}
                            className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${config.ttsEnabled ? 'bg-slate-900' : dark ? 'bg-white/20' : 'bg-slate-200'}`}
                        >
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow ${config.ttsEnabled ? 'left-6' : 'left-1'}`} />
                        </button>
                    </div>

                    {/* Voice selector */}
                    {ttsVoices.length > 0 && (
                        <div className="mb-3">
                            <span className={`text-[11px] block mb-1.5 ${dark ? 'text-white/40' : 'text-slate-400'}`}>Voice</span>
                            <select
                                value={config.ttsVoiceURI}
                                onChange={e => onUpdateConfig({ ttsVoiceURI: e.target.value })}
                                className={`w-full text-xs px-3 py-2 rounded-lg border outline-none transition-colors cursor-pointer ${dark
                                    ? 'bg-white/5 border-white/10 text-white/80'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                    }`}
                            >
                                {ttsVoices.map(v => (
                                    <option key={v.voiceURI} value={v.voiceURI}>
                                        {v.name} ({v.lang})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* TTS rate */}
                    <div>
                        <span className={`text-[11px] block mb-1.5 ${dark ? 'text-white/40' : 'text-slate-400'}`}>
                            Speed — {config.ttsRate.toFixed(1)}×
                        </span>
                        <input
                            type="range"
                            min="0.5"
                            max="3"
                            step="0.1"
                            value={config.ttsRate}
                            onChange={e => onUpdateConfig({ ttsRate: Number(e.target.value) })}
                            className="w-full h-1.5 accent-slate-700 cursor-pointer"
                        />
                        <div className={`flex justify-between text-[10px] mt-1 ${dark ? 'text-white/30' : 'text-slate-400'}`}>
                            <span>0.5×</span><span>3×</span>
                        </div>
                    </div>
                </div>

            </div>
        </motion.div>
    );
};
