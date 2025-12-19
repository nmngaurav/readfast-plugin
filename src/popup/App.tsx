import React from 'react';
import { BookOpen, Zap, User } from 'lucide-react';
import '../index.css';

const Popup: React.FC = () => {
    const handleOpenReader = () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0].id) {
                chrome.tabs.sendMessage(tabs[0].id, { action: "TOGGLE_READER" });
                window.close();
            }
        });
    };

    return (
        <div className="w-[300px] bg-slate-50 p-4 font-sans text-slate-900">
            <header className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-4">
                <div className="bg-blue-600 p-2 rounded-lg">
                    <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="font-bold text-lg leading-tight">ReadFast</h1>
                    <p className="text-xs text-slate-500">Speed Reading Extension</p>
                </div>
            </header>

            <div className="space-y-3">
                <button
                    onClick={handleOpenReader}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200"
                >
                    <BookOpen className="w-5 h-5" />
                    Read This Page
                </button>

                <button className="w-full bg-white hover:bg-slate-100/50 border border-slate-200 text-slate-700 font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200">
                    <User className="w-5 h-5" />
                    Dashboard
                </button>

                <div className="pt-4 border-t border-slate-200">
                    <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                        <p className="text-xs text-amber-800 font-medium mb-1">Free Plan Limit: 300 WPM</p>
                        <button
                            onClick={() => window.open('https://razorpay.me/@readfast', '_blank')}
                            className="text-xs text-blue-600 font-bold hover:underline"
                        >
                            Upgrade to Premium &rarr;
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Popup;
