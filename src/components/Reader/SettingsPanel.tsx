import React from 'react';
import { X, Check } from 'lucide-react';
import type { ReaderConfig, RSVPMode, GuidedMode } from '../../types';

interface SettingsPanelProps {
    config: ReaderConfig;
    onUpdateConfig: (updates: Partial<ReaderConfig>) => void;
    onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ config, onUpdateConfig, onClose }) => {
    return (
        <div className="absolute bottom-24 right-6 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-slate-900">Reader Settings</h3>
                <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full text-slate-500">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="space-y-6">
                {/* Mode Specific Settings */}
                {config.mode === 'rsvp' ? (
                    <div>
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3 block">RSVP Style</label>
                        <div className="grid grid-cols-2 gap-2">
                            {(['phrase', 'line'] as RSVPMode[]).map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => onUpdateConfig({ rsvpMode: mode })}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium border ${config.rsvpMode === mode
                                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                >
                                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div>
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3 block">Highlight Style</label>
                        <div className="grid grid-cols-2 gap-2">
                            {(['wordByWord', 'sentence'] as GuidedMode[]).map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => onUpdateConfig({ guidedMode: mode })}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium border ${config.guidedMode === mode
                                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                >
                                    {mode === 'wordByWord' ? 'Word' : 'Sentence'}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Text Style */}
                <div>
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3 block">Text Style</label>
                    <div className="grid grid-cols-3 gap-2">
                        {['normal', 'bionic', 'half-bold'].map((style) => (
                            <button
                                key={style}
                                onClick={() => onUpdateConfig({ fontStyle: style as any })}
                                className={`px-2 py-2 rounded-lg text-xs font-medium border ${config.fontStyle === style
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                    }`}
                            >
                                {style === 'half-bold' ? 'Half-Bold' : style.charAt(0).toUpperCase() + style.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Reading Light */}
                <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Reading Light</label>
                    <button
                        onClick={() => onUpdateConfig({ isReadingLightOn: !config.isReadingLightOn })}
                        className={`w-12 h-6 rounded-full transition-colors relative ${config.isReadingLightOn ? 'bg-blue-600' : 'bg-slate-200'}`}
                    >
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${config.isReadingLightOn ? 'left-7' : 'left-1'}`} />
                    </button>
                </div>

                {/* Theme */}
                <div>
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3 block">Theme</label>
                    <div className="flex gap-2">
                        {['light', 'dark', 'sepia'].map((theme) => (
                            <button
                                key={theme}
                                onClick={() => onUpdateConfig({ theme: theme as any })}
                                className={`w-8 h-8 rounded-full border flex items-center justify-center ${theme === 'light' ? 'bg-white border-slate-200' :
                                    theme === 'dark' ? 'bg-slate-900 border-slate-700' :
                                        'bg-amber-50 border-amber-200'
                                    }`}
                            >
                                {config.theme === theme && <Check className={`w-4 h-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`} />}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
