import React, { useState } from 'react';
import { XIcon } from './components/icons';
import { SrtTranslator } from './components/SrtTranslator';
import { TextTranslator } from './components/TextTranslator';
import { TextToSpeech } from './components/TextToSpeech';
import { ToolbarTabs } from './components/ToolbarTabs';

export type Tab = 'srt' | 'text' | 'tts';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('srt');
    const [isContactBannerVisible, setIsContactBannerVisible] = useState(true);

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'text':
                return <TextTranslator />;
            case 'tts':
                return <TextToSpeech />;
            case 'srt':
            default:
                return <SrtTranslator />;
        }
    };

    return (
        <div className="min-h-screen text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col sm:flex-row justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold tracking-tight mb-4 sm:mb-0 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
                        GBao <span className="text-purple-400">Tool</span>
                    </h1>
                    {/* The help button has been removed as per the user's request */}
                </header>

                {isContactBannerVisible && (
                    <div className="relative bg-purple-900/40 border border-purple-700/50 text-gray-200 px-4 py-3 rounded-lg mb-6 flex justify-between items-center animate-fade-in shadow-lg">
                        <p className="text-sm pr-4">
                            Bạn có thắc mắc hay cần hỗ trợ gì liên hệ admin qua <strong className="contact-highlight">ZALO: 0329938273</strong>
                        </p>
                        <button
                            onClick={() => setIsContactBannerVisible(false)}
                            className="p-1.5 rounded-full hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
                            aria-label="Đóng thông báo"
                        >
                            <XIcon className="h-5 w-5" />
                        </button>
                    </div>
                )}

                <ToolbarTabs activeTab={activeTab} setActiveTab={setActiveTab} />

                <main className="mt-6">
                    {renderActiveTab()}
                </main>
            </div>
        </div>
    );
};

export default App;