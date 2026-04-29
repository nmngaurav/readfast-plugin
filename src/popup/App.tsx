import { useState } from 'react';
import { Zap, BookOpen, AlignJustify, Layers, Sparkles, Layout, ChevronRight } from 'lucide-react';
import { AIPanel } from '../components/AIPanel';
import { BRAND_LOGO_DATA_URI } from '../constants/brand-logo';
import '../index.css';

type ReadMode = 'rsvp' | 'guided' | 'scroll' | 'chunk';

const MODES: { id: ReadMode; label: string; desc: string; Icon: React.FC<{ className?: string }> }[] = [
    { id: 'rsvp', label: 'RSVP', desc: 'Flash words at speed', Icon: Zap },
    { id: 'guided', label: 'Guided', desc: 'Progressive highlight', Icon: BookOpen },
    { id: 'scroll', label: 'Scroll', desc: 'Classic reading', Icon: AlignJustify },
    { id: 'chunk', label: 'Chunk', desc: 'Phrase by phrase', Icon: Layers },
];

function App() {
    const [activeTab, setActiveTab] = useState<'read' | 'ai'>('read');
    const [selectedMode, setSelectedMode] = useState<ReadMode>('rsvp');

    const handleOpenReader = async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab.id) {
            await chrome.tabs.sendMessage(tab.id, {
                action: 'TOGGLE_READER',
                mode: selectedMode,
            });
            window.close();
        }
    };

    const handleContentGenerated = async (title: string, content: string) => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab.id) {
            await chrome.tabs.sendMessage(tab.id, {
                action: 'OPEN_WITH_CONTENT',
                data: { title, content },
            });
            window.close();
        }
    };

    return (
        <div className="w-[350px] bg-white min-h-[480px] flex flex-col font-sans overflow-hidden">

            {/* ── Brand Header ── */}
            <div className="bg-[#0a0a0a] px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <img
                        src={BRAND_LOGO_DATA_URI}
                        alt="ReadFast"
                        className="w-8 h-8 rounded-md object-cover"
                    />
                    <div>
                        <h1 className="text-white font-semibold text-base leading-tight tracking-tight">ReadFast</h1>
                        <p className="text-white/40 text-[11px] leading-tight">Speed reading, supercharged</p>
                    </div>
                </div>

                {/* Tab toggle */}
                <div className="flex bg-white/10 rounded-lg p-1 gap-0.5">
                    <button
                        onClick={() => setActiveTab('read')}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === 'read'
                                ? 'bg-white text-[#0a0a0a]'
                                : 'text-white/60 hover:text-white'
                            }`}
                    >
                        Read
                    </button>
                    <button
                        onClick={() => setActiveTab('ai')}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${activeTab === 'ai'
                                ? 'bg-white text-[#0a0a0a]'
                                : 'text-white/60 hover:text-white'
                            }`}
                    >
                        <Sparkles className="w-3 h-3" />
                        AI
                    </button>
                </div>
            </div>

            {/* ── Content ── */}
            <div className="flex-1 flex flex-col p-4 gap-4">
                {activeTab === 'read' ? (
                    <>
                        {/* Mode Selection */}
                        <div>
                            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-3">
                                Reading Mode
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {MODES.map(({ id, label, desc, Icon }) => {
                                    const isActive = selectedMode === id;
                                    return (
                                        <button
                                            key={id}
                                            onClick={() => setSelectedMode(id)}
                                            className={`flex flex-col items-start gap-1.5 p-3 rounded-xl border transition-all text-left ${isActive
                                                    ? 'bg-blue-50 border-blue-200 shadow-sm shadow-blue-100'
                                                    : 'bg-slate-50 border-slate-100 hover:border-slate-200 hover:bg-white'
                                                }`}
                                        >
                                            <div className={`p-1.5 rounded-lg ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                                <Icon className="w-3.5 h-3.5" />
                                            </div>
                                            <div>
                                                <p className={`text-sm font-semibold leading-tight ${isActive ? 'text-blue-700' : 'text-slate-700'}`}>
                                                    {label}
                                                </p>
                                                <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* CTA */}
                        <button
                            onClick={handleOpenReader}
                            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 text-sm"
                        >
                            <Zap className="w-4 h-4 fill-current" />
                            Start Reading
                        </button>

                        {/* Pro upsell */}
                        <div
                            onClick={() => window.open('https://razorpay.me/@readfast', '_blank')}
                            className="flex items-center justify-between bg-gradient-to-r from-violet-600 to-indigo-600 p-4 rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
                        >
                            <div>
                                <p className="text-white font-semibold text-sm">Upgrade to Pro</p>
                                <p className="text-white/70 text-xs mt-0.5">AI summaries, PDF & more</p>
                            </div>
                            <div className="flex items-center gap-1 bg-white/20 px-3 py-1.5 rounded-lg">
                                <span className="text-white text-xs font-medium">Plans</span>
                                <ChevronRight className="w-3 h-3 text-white" />
                            </div>
                        </div>
                    </>
                ) : (
                    <AIPanel onContentGenerated={handleContentGenerated} />
                )}
            </div>

            {/* ── Footer ── */}
            <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
                <button
                    onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('src/dashboard/index.html') })}
                    className="text-xs text-slate-400 hover:text-slate-600 font-medium flex items-center justify-center gap-1.5 mx-auto transition-colors"
                >
                    <Layout className="w-3.5 h-3.5" />
                    Open Dashboard
                </button>
            </div>
        </div>
    );
}

export default App;
