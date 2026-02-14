import { useState } from 'react';
import { BookOpen, Zap, Sparkles, Layout } from 'lucide-react';
import { AIPanel } from '../components/AIPanel';
import '../index.css';

function App() {
    const [activeTab, setActiveTab] = useState<'read' | 'ai'>('read');

    const handleOpenReader = async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab.id) {
            await chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_READER' });
            window.close();
        }
    };

    const handleContentGenerated = async (title: string, content: string) => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab.id) {
            await chrome.tabs.sendMessage(tab.id, {
                action: 'OPEN_WITH_CONTENT',
                data: { title, content }
            });
            window.close();
        }
    };

    return (
        <div className="w-[350px] bg-slate-50 min-h-[400px] flex flex-col font-sans">
            {/* Header */}
            <div className="bg-white p-4 border-b border-slate-200 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg">
                        <Zap className="w-5 h-5 text-white fill-current" />
                    </div>
                    <h1 className="font-bold text-lg text-slate-800 tracking-tight">ReadFast</h1>
                </div>
                <div className="flex bg-slate-100 rounded-lg p-1">
                    <button
                        onClick={() => setActiveTab('read')}
                        className={`p-1.5 rounded-md transition-all ${activeTab === 'read' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <BookOpen className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setActiveTab('ai')}
                        className={`p-1.5 rounded-md transition-all ${activeTab === 'ai' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <Sparkles className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
                {activeTab === 'read' ? (
                    <div className="space-y-4">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <BookOpen className="w-8 h-8 text-blue-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-slate-900 mb-2">Read Current Page</h2>
                            <p className="text-sm text-slate-500 mb-6">Instantly convert this article into a speed-reading stream.</p>

                            <button
                                onClick={handleOpenReader}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                <Zap className="w-5 h-5 fill-current" />
                                Start Reading
                            </button>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-5 rounded-2xl text-white shadow-lg overflow-hidden relative group cursor-pointer hover:shadow-xl transition-all">
                            <div className="relative z-10">
                                <h3 className="font-bold text-lg mb-1">Upgrade to Pro</h3>
                                <p className="text-white/80 text-sm mb-4">Unlock AI Summaries, PDF support & more.</p>
                                <button
                                    onClick={() => window.open('https://razorpay.me/@readfast', '_blank')}
                                    className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-white/20"
                                >
                                    View Plans
                                </button>
                            </div>
                            <Sparkles className="absolute -bottom-4 -right-4 w-24 h-24 text-white/10 rotate-12 group-hover:rotate-[20deg] group-hover:scale-110 transition-transform duration-500" />
                        </div>
                    </div>
                ) : (
                    <AIPanel onContentGenerated={handleContentGenerated} />
                )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-slate-200 bg-white text-center">
                <button
                    onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('src/dashboard/index.html') })}
                    className="text-xs text-slate-400 hover:text-slate-600 font-medium flex items-center justify-center gap-1 mx-auto"
                >
                    <Layout className="w-3 h-3" />
                    Open Dashboard
                </button>
            </div>
        </div>
    );
}

export default App;
