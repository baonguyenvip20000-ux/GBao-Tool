import React, { useState } from 'react';
import { translateText } from '../services/gemini';
import { TARGET_LANGUAGES, TargetLanguage } from '../types';
import { LoaderIcon, TextTranslateIcon, SwapIcon } from './icons';

export const TextTranslator: React.FC = () => {
    const [sourceText, setSourceText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [sourceLang, setSourceLang] = useState<TargetLanguage | 'auto'>('auto');
    const [targetLang, setTargetLang] = useState<TargetLanguage>('vi');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleTranslate = async () => {
        if (!sourceText.trim() || isLoading) return;
        if (!process.env.API_KEY) {
            setError("Lỗi: Không tìm thấy khóa API của Gemini.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setTranslatedText('');
        try {
            const result = await translateText(sourceText, targetLang, sourceLang);
            setTranslatedText(result);
        } catch (err) {
            console.error("Translation Error:", err);
            setError("Không thể dịch văn bản. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSwapLanguages = () => {
        if (sourceLang === 'auto') return;
        setSourceLang(targetLang);
        setTargetLang(sourceLang);
        setSourceText(translatedText);
        setTranslatedText(sourceText);
    };

    return (
        <div className="bg-gray-950/50 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-2xl border border-gray-800/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start relative">
                
                {/* Source Text Area */}
                <div className="flex flex-col gap-4">
                    <select
                        value={sourceLang}
                        onChange={(e) => setSourceLang(e.target.value as TargetLanguage | 'auto')}
                        className="w-full bg-gray-800 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition"
                    >
                        <option value="auto">Auto-detect Language</option>
                        {Object.entries(TARGET_LANGUAGES).map(([code, name]) => (
                            <option key={code} value={code}>{name}</option>
                        ))}
                    </select>
                    <textarea
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        placeholder="Nhập văn bản cần dịch..."
                        className="w-full h-64 bg-gray-800 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition resize-y"
                    />
                </div>

                {/* Swap Button for Desktop */}
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:block">
                    <button 
                        onClick={handleSwapLanguages} 
                        disabled={sourceLang === 'auto'}
                        title="Swap languages" 
                        className="p-3 rounded-full bg-gray-700 hover:bg-purple-600 text-gray-300 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                        <SwapIcon />
                    </button>
                </div>

                {/* Target Text Area */}
                <div className="flex flex-col gap-4">
                    <select
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value as TargetLanguage)}
                        className="w-full bg-gray-800 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition"
                    >
                        {Object.entries(TARGET_LANGUAGES).map(([code, name]) => (
                            <option key={code} value={code}>{name}</option>
                        ))}
                    </select>
                    <textarea
                        value={translatedText}
                        readOnly
                        placeholder="Kết quả dịch..."
                        className="w-full h-64 bg-gray-900 text-gray-300 p-3 rounded-lg border border-gray-700/50 resize-y cursor-copy"
                    />
                </div>
            </div>
            
            {error && <p className="text-red-400 text-center mt-4">{error}</p>}
            
            <div className="mt-6 text-center">
                <button 
                    onClick={handleTranslate} 
                    disabled={isLoading || !sourceText.trim()}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-lg shadow-lg disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100 transform hover:scale-105 transition-all duration-200"
                >
                    {isLoading ? <LoaderIcon /> : <TextTranslateIcon />}
                    <span>{isLoading ? 'Đang dịch...' : 'Dịch'}</span>
                </button>
            </div>
        </div>
    );
};