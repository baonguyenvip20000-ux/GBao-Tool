import React from 'react';
import { SettingsIcon } from './icons';

interface ApiKeySelectorProps {
    onSelectKey: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey }) => (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-850 rounded-2xl border-2 border-dashed border-gray-700">
        <div className="p-4 bg-purple-900/30 rounded-full mb-4">
            <SettingsIcon className="w-8 h-8 text-purple-400" />
        </div>
        <h3 className="text-xl font-bold text-white mt-4 mb-2">Chọn API Key & Bậc Miễn Phí</h3>
        <p className="text-gray-400 max-w-md mb-6">
            Tính năng này sử dụng công nghệ tạo video tiên tiến của Google.
            <strong className="text-white"> Google có Bậc miễn phí cho người dùng mới,</strong>
            cho phép bạn tạo video mà không tốn chi phí trong giới hạn cho phép.
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline ml-1 font-semibold">
                Tìm hiểu thêm về giá & giới hạn miễn phí.
            </a>
        </p>
        <button
            onClick={onSelectKey}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
        >
            Chọn khóa API để bắt đầu
        </button>
    </div>
);