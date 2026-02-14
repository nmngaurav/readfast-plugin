import React, { useState } from 'react';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { APIService } from '../services/api';

interface AIPanelProps {
    onContentGenerated: (title: string, content: string) => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({ onContentGenerated }) => {
    const [topic, setTopic] = useState('');
    const [length, setLength] = useState(5);
    const [level, setLevel] = useState('INTERMEDIATE');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!topic.trim()) return;

        setIsGenerating(true);
        setError(null);

        try {
            const response = await APIService.generateContent({
                topic,
                targetMinutes: length,
                readingLevel: level
            });

            if (response.success && response.content) {
                onContentGenerated(response.title || topic, response.content);
            } else {
                setError(response.error || "Failed to generate content");
            }
        } catch (e) {
            setError("Network error. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-purple-100 text-purple-600 rounded-lg">
                    <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-slate-800">AI Generator</h3>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Topic</label>
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Quantum Computing, History of Rome..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all font-medium text-sm"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Length</label>
                        <select
                            value={length}
                            onChange={(e) => setLength(Number(e.target.value))}
                            className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                        >
                            <option value={3}>Short (3m)</option>
                            <option value={5}>Medium (5m)</option>
                            <option value={10}>Long (10m)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Level</label>
                        <select
                            value={level}
                            onChange={(e) => setLevel(e.target.value)}
                            className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                        >
                            <option value="BEGINNER">Simple</option>
                            <option value="INTERMEDIATE">Normal</option>
                            <option value="ADVANCED">Expert</option>
                        </select>
                    </div>
                </div>

                {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !topic.trim()}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Thinking...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4" />
                            Generate & Read
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};
