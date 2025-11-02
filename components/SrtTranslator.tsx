import React, { useState, useCallback, useRef } from 'react';
import { TranslationFile, TranslationStatus, SRTBlock, TargetLanguage } from '../types';
import { parseSrt, serializeSrt } from '../services/srt';
import { translateSrtBlocks } from '../services/gemini';
import { createZip } from '../services/zip';
import { Controls } from './Controls';
import { FileCard } from './FileCard';
import { SettingsModal } from './SettingsModal';
import { UploadIcon } from './icons';

export const SrtTranslator: React.FC = () => {
    const [files, setFiles] = useState<TranslationFile[]>([]);
    const [targetLang, setTargetLang] = useState<TargetLanguage>('vi');
    const [advancedPrompt, setAdvancedPrompt] = useState<string>('');
    const [dotNames, setDotNames] = useState<string>('');
    const [glossary, setGlossary] = useState<string>('');
    const [isTranslating, setIsTranslating] = useState<boolean>(false);
    const [overallProgress, setOverallProgress] = useState(0);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = event.target.files;
        if (selectedFiles) {
            const newFiles: TranslationFile[] = Array.from(selectedFiles).map((file: File, index) => ({
                id: `${file.name}-${Date.now()}-${index}`,
                file,
                status: TranslationStatus.PENDING,
                progress: 0,
                originalSrt: [],
                translatedSrt: [],
            }));
            setFiles(prev => [...prev, ...newFiles]);
        }
    };

    const updateFileState = (id: string, updates: Partial<TranslationFile>) => {
        setFiles(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    };

    const handleTranslateAll = useCallback(async () => {
        if (!process.env.API_KEY) {
            alert("Lỗi: Không tìm thấy khóa API của Gemini. Vui lòng đảm bảo biến môi trường API_KEY đã được thiết lập.");
            return;
        }

        setIsTranslating(true);
        setOverallProgress(0);
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        const filesToTranslate = files.filter(f => f.status !== TranslationStatus.COMPLETED);
        const totalFiles = filesToTranslate.length;
        let completedFiles = 0;

        for (const file of filesToTranslate) {
            if (signal.aborted) break;
            try {
                const text = await file.file.text();
                const parsedSrt = parseSrt(text);
                updateFileState(file.id, { status: TranslationStatus.TRANSLATING, originalSrt: parsedSrt, progress: 0 });

                const translatedSrt = await translateSrtBlocks(
                    parsedSrt,
                    targetLang,
                    advancedPrompt,
                    (progress) => updateFileState(file.id, { progress }),
                    signal
                );
                
                if (signal.aborted) throw new Error('Operation aborted');

                updateFileState(file.id, { status: TranslationStatus.COMPLETED, translatedSrt, progress: 100 });
                completedFiles++;
                setOverallProgress((completedFiles / totalFiles) * 100);

            } catch (error) {
                if ((error as Error).name === 'AbortError') {
                    updateFileState(file.id, { status: TranslationStatus.PENDING, progress: 0 });
                } else {
                    console.error(`Error translating ${file.file.name}:`, error);
                    updateFileState(file.id, { status: TranslationStatus.ERROR, progress: 0 });
                }
            }
        }

        setIsTranslating(false);
    }, [files, targetLang, advancedPrompt]);
    
    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        setIsTranslating(false);
    };

    const handleRetryFile = async (id: string) => {
        const fileToRetry = files.find(f => f.id === id);
        if (!fileToRetry || fileToRetry.status !== TranslationStatus.ERROR) return;

        setIsTranslating(true);
        try {
            updateFileState(id, { status: TranslationStatus.TRANSLATING, progress: 0 });
            const translatedSrt = await translateSrtBlocks(
                fileToRetry.originalSrt,
                targetLang,
                advancedPrompt,
                (progress) => updateFileState(id, { progress })
            );
            updateFileState(id, { status: TranslationStatus.COMPLETED, translatedSrt, progress: 100 });
        } catch (error) {
            console.error(`Error retrying ${fileToRetry.file.name}:`, error);
            updateFileState(id, { status: TranslationStatus.ERROR, progress: 0 });
        }
        setIsTranslating(false);
    };

    const handleExportSingle = (id: string) => {
        const file = files.find(f => f.id === id);
        if (file && file.translatedSrt.length > 0) {
            const content = serializeSrt(file.translatedSrt);
            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            const link = document.createElement('a');
            const originalName = file.file.name.replace(/\.srt$/i, '');
            link.href = URL.createObjectURL(blob);
            link.download = `${originalName}.${targetLang}.srt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    
    const handleExportAll = async () => {
        const filesToZip = files.filter(f => f.status === TranslationStatus.COMPLETED);
        if (filesToZip.length > 0) {
            await createZip(filesToZip, targetLang);
        } else {
            alert('Không có file nào đã dịch xong để xuất.');
        }
    };

    const handleClearAll = () => {
        setFiles([]);
        setOverallProgress(0);
    };

    const applyDotNamesToAll = () => {
        const names = dotNames.split(',').map(n => n.trim()).filter(Boolean);
        if (names.length === 0) return;

        setFiles(prevFiles => prevFiles.map(file => {
            if (file.status !== TranslationStatus.COMPLETED) return file;
            
            const updatedSrt = file.translatedSrt.map(block => {
                let newText = block.text;
                names.forEach(name => {
                    const regex = new RegExp(`(?<!\\.)\\b${name}\\b`, 'g');
                    newText = newText.replace(regex, `.${name}`);
                });
                return { ...block, text: newText };
            });

            return { ...file, translatedSrt: updatedSrt };
        }));
    };
    
    const applyGlossaryToAll = () => {
        const rules = glossary.split('\n')
            .map(line => line.split('=>').map(item => item.trim()))
            .filter(parts => parts.length === 2 && parts[0] && parts[1]);
        if (rules.length === 0) return;
        
        setFiles(prevFiles => prevFiles.map(file => {
            if (file.status !== TranslationStatus.COMPLETED) return file;
            
            const updatedSrt = file.translatedSrt.map(block => {
                let newText = block.text;
                rules.forEach(([original, replacement]) => {
                    const regex = new RegExp(original, 'g');
                    newText = newText.replace(regex, replacement);
                });
                return { ...block, text: newText };
            });

            return { ...file, translatedSrt: updatedSrt };
        }));
    };

    const handleSaveDraft = () => {
        const draft = {
            files: files.map(f => ({
                id: f.id,
                fileName: f.file.name,
                status: f.status,
                progress: f.progress,
                originalSrt: f.originalSrt,
                translatedSrt: f.translatedSrt,
            })),
            targetLang,
            advancedPrompt,
            dotNames,
            glossary,
        };
        const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `srt_translator_draft_${new Date().toISOString()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleLoadDraft = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const draft = JSON.parse(e.target?.result as string);
                setTargetLang(draft.targetLang);
                setAdvancedPrompt(draft.advancedPrompt);
                setDotNames(draft.dotNames);
                setGlossary(draft.glossary);
                const loadedFiles: TranslationFile[] = draft.files.map((f: {
                    id: string;
                    fileName: string;
                    status: TranslationStatus;
                    progress: number;
                    originalSrt: SRTBlock[];
                    translatedSrt: SRTBlock[];
                }) => ({
                    id: f.id,
                    status: f.status,
                    progress: f.progress,
                    originalSrt: f.originalSrt,
                    translatedSrt: f.translatedSrt,
                    file: new File([], f.fileName, { type: 'text/plain' }),
                }));
                setFiles(loadedFiles);
            } catch (error) {
                alert('Tệp nháp không hợp lệ.');
                console.error("Error loading draft:", error);
            }
        };
        reader.readAsText(file);
    };

    return (
        <>
            <div className="bg-gray-950/50 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-2xl border border-gray-800/50">
                <Controls
                    onFileChange={handleFileChange}
                    onTranslateAll={handleTranslateAll}
                    onStop={handleStop}
                    onExportAll={handleExportAll}
                    onClearAll={handleClearAll}
                    onSaveDraft={handleSaveDraft}
                    onLoadDraft={handleLoadDraft}
                    isTranslating={isTranslating}
                    targetLang={targetLang}
                    onTargetLangChange={setTargetLang}
                    advancedPrompt={advancedPrompt}
                    onAdvancedPromptChange={setAdvancedPrompt}
                    onOpenSettings={() => setIsSettingsModalOpen(true)}
                    hasFiles={files.length > 0}
                    hasCompletedFiles={files.some(f => f.status === TranslationStatus.COMPLETED)}
                />
                
                {isTranslating && (
                    <div className="mt-6 px-2">
                        <h3 className="text-lg font-semibold mb-2 text-gray-300">Tiến trình tổng thể</h3>
                        <div className="w-full bg-gray-700/50 rounded-full h-4 overflow-hidden">
                            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-4 rounded-full transition-all duration-500" style={{ width: `${overallProgress}%` }}></div>
                        </div>
                    </div>
                )}

                <div className="mt-8">
                    {files.length === 0 ? (
                         <div className="text-center py-16 px-6 border-2 border-dashed border-gray-700/50 rounded-xl bg-gray-900/30">
                            <UploadIcon className="mx-auto h-12 w-12 text-gray-500"/>
                            <h3 className="mt-4 text-lg font-semibold text-white">Bắt đầu dịch phụ đề</h3>
                            <p className="text-gray-400 mt-2">Tải lên các tệp .SRT của bạn để bắt đầu. <br/> Bạn có thể chọn nhiều tệp cùng một lúc.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {files.map(file => (
                                <FileCard 
                                    key={file.id}
                                    fileData={file}
                                    onExport={handleExportSingle}
                                    onRetry={handleRetryFile}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <SettingsModal
                isOpen={isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)}
                dotNames={dotNames}
                onDotNamesChange={setDotNames}
                onApplyDotNames={applyDotNamesToAll}
                glossary={glossary}
                onGlossaryChange={setGlossary}
                onApplyGlossary={applyGlossaryToAll}
            />
        </>
    );
};