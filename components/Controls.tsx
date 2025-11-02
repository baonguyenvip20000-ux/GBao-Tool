import React from 'react';
import { TargetLanguage, TARGET_LANGUAGES } from '../types';
import { UploadIcon, TranslateIcon, StopIcon, ZipIcon, ClearIcon, SettingsIcon, SaveIcon, LoadIcon } from './icons';

interface ControlsProps {
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onTranslateAll: () => void;
    onStop: () => void;
    onExportAll: () => void;
    onClearAll: () => void;
    onSaveDraft: () => void;
    onLoadDraft: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isTranslating: boolean;
    targetLang: TargetLanguage;
    onTargetLangChange: (lang: TargetLanguage) => void;
    advancedPrompt: string;
    onAdvancedPromptChange: (prompt: string) => void;
    onOpenSettings: () => void;
    hasFiles: boolean;
    hasCompletedFiles: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
    onFileChange, onTranslateAll, onStop, onExportAll, onClearAll, onSaveDraft, onLoadDraft, isTranslating,
    targetLang, onTargetLangChange, advancedPrompt, onAdvancedPromptChange, onOpenSettings, hasFiles, hasCompletedFiles
}) => {
    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left Column: Upload and Config */}
                <div className="lg:col-span-2 space-y-4 bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
                     <label className="block w-full">
                        <span className="text-gray-300 font-semibold mb-2 block">1. Tải lên tệp SRT</span>
                        <div className="relative">
                            <input
                                type="file"
                                multiple
                                accept=".srt"
                                onChange={onFileChange}
                                className="hidden"
                                id="file-upload"
                            />
                            <label htmlFor="file-upload" className="flex items-center justify-center gap-3 w-full px-4 py-3 bg-gray-800/70 hover:bg-gray-800 border-2 border-dashed border-gray-600 hover:border-purple-500 rounded-lg cursor-pointer transition-colors duration-200">
                                <UploadIcon className="text-gray-400" />
                                <span className="font-semibold text-gray-300">Chọn hoặc kéo thả tệp</span>
                            </label>
                        </div>
                    </label>
                    <label className="block">
                        <span className="text-gray-300 font-semibold mb-2 block">2. Ngôn ngữ đầu ra</span>
                        <select
                            value={targetLang}
                            onChange={(e) => onTargetLangChange(e.target.value as TargetLanguage)}
                            className="w-full bg-gray-800/70 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition"
                        >
                            {Object.entries(TARGET_LANGUAGES).map(([code, name]) => (
                                <option key={code} value={code}>{name}</option>
                            ))}
                        </select>
                    </label>
                </div>

                {/* Right Column: Advanced Prompt */}
                <div className="lg:col-span-3 bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
                    <label className="block h-full flex flex-col">
                        <span className="text-gray-300 font-semibold mb-2 block">3. Yêu cầu nâng cao (tùy chọn)</span>
                        <textarea
                            value={advancedPrompt}
                            onChange={(e) => onAdvancedPromptChange(e.target.value)}
                            placeholder="Ví dụ: Giữ cách xưng hô kính trọng, không dịch tên riêng, viết văn phong đời thường, giữ emoji và dấu câu..."
                            className="w-full flex-grow bg-gray-800/70 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition resize-none"
                        />
                    </label>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-4 border-t border-gray-800">
                <button onClick={onOpenSettings} className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700/80 border border-gray-700 rounded-lg shadow-md transition-colors duration-200">
                    <SettingsIcon />
                    <span>.Tên / Glossary</span>
                </button>

                {isTranslating ? (
                    <button onClick={onStop} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-bold rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200">
                        <StopIcon />
                        <span>Dừng dịch</span>
                    </button>
                ) : (
                    <button onClick={onTranslateAll} disabled={!hasFiles} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-lg shadow-lg disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100 transform hover:scale-105 transition-all duration-200">
                        <TranslateIcon />
                        <span>Dịch tất cả</span>
                    </button>
                )}

                <button onClick={onExportAll} disabled={!hasCompletedFiles || isTranslating} className="flex items-center gap-2 px-4 py-2 bg-green-600/90 hover:bg-green-600 border border-green-500/50 text-white rounded-lg shadow-md disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200">
                    <ZipIcon />
                    <span>Xuất tất cả (ZIP)</span>
                </button>
                
                <div className="flex gap-2">
                    <button onClick={onSaveDraft} disabled={!hasFiles} title="Lưu Nháp" className="p-2 bg-gray-800 hover:bg-gray-700/80 border border-gray-700 rounded-lg shadow-md disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200">
                        <SaveIcon />
                    </button>
                     <label title="Nạp Nháp" className="p-2 bg-gray-800 hover:bg-gray-700/80 border border-gray-700 rounded-lg shadow-md cursor-pointer transition-colors duration-200">
                        <LoadIcon />
                        <input type="file" accept=".json" onChange={onLoadDraft} className="hidden" />
                    </label>
                </div>

                <button onClick={onClearAll} disabled={!hasFiles || isTranslating} title="Xóa tất cả" className="p-2 bg-red-900/50 hover:bg-red-800/60 text-red-300 hover:text-white rounded-lg shadow-md disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200">
                    <ClearIcon />
                </button>
            </div>
        </div>
    );
};