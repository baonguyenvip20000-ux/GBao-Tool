import React from 'react';
import { TranslationFile, TranslationStatus } from '../types';
import { CheckCircleIcon, ErrorIcon, ExportIcon, PendingIcon, ProcessingIcon, RetryIcon } from './icons';

interface FileCardProps {
    fileData: TranslationFile;
    onExport: (id: string) => void;
    onRetry: (id: string) => void;
}

const statusInfo = {
    [TranslationStatus.PENDING]: { icon: <PendingIcon />, color: 'text-gray-400', bgColor: 'bg-gray-900/50', name: 'Đang chờ' },
    [TranslationStatus.TRANSLATING]: { icon: <ProcessingIcon />, color: 'text-blue-400', bgColor: 'bg-blue-900/30', name: 'Đang dịch' },
    [TranslationStatus.COMPLETED]: { icon: <CheckCircleIcon />, color: 'text-green-400', bgColor: 'bg-green-900/30', name: 'Hoàn thành' },
    [TranslationStatus.ERROR]: { icon: <ErrorIcon />, color: 'text-red-400', bgColor: 'bg-red-900/30', name: 'Lỗi' },
};

export const FileCard: React.FC<FileCardProps> = ({ fileData, onExport, onRetry }) => {
    const { id, file, status, progress } = fileData;
    const { icon, color, bgColor, name } = statusInfo[status];

    return (
        <div className={`flex flex-col p-4 rounded-xl shadow-lg border border-gray-700/50 transition-all duration-300 hover:border-purple-500/70 hover:scale-[1.03] ${bgColor}`}>
            <div className="flex-grow">
                <h3 className="font-bold text-white truncate mb-2" title={file.name}>{file.name}</h3>
                <div className="flex items-center gap-2 text-sm mb-4">
                    <span className={color}>{icon}</span>
                    <span className={`font-semibold ${color}`}>{name}</span>
                </div>
                
                <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2 overflow-hidden">
                    <div
                        className={`h-2.5 rounded-full transition-all duration-500 ${status === TranslationStatus.COMPLETED ? 'bg-green-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`}
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <p className="text-right text-xs text-gray-400">{Math.round(progress)}%</p>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-700/50 flex justify-end gap-2">
                {status === TranslationStatus.ERROR && (
                    <button onClick={() => onRetry(id)} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-md transition-colors">
                        <RetryIcon /> Thử lại
                    </button>
                )}
                {status === TranslationStatus.COMPLETED && (
                    <button onClick={() => onExport(id)} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors">
                       <ExportIcon /> Xuất
                    </button>
                )}
            </div>
        </div>
    );
};