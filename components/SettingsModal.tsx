import React from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    dotNames: string;
    onDotNamesChange: (value: string) => void;
    onApplyDotNames: () => void;
    glossary: string;
    onGlossaryChange: (value: string) => void;
    onApplyGlossary: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen, onClose, dotNames, onDotNamesChange, onApplyDotNames, glossary, onGlossaryChange, onApplyGlossary
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div className="bg-gray-850 rounded-2xl shadow-xl w-full max-w-2xl p-8 border border-gray-700" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-6">.Tên & Glossary</h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Dot Names */}
                    <div>
                        <h3 className="text-lg font-semibold text-purple-400 mb-2">.Tên tự động</h3>
                        <p className="text-sm text-gray-400 mb-3">Nhập danh sách tên, phân tách bằng dấu phẩy. Sẽ tự động thêm dấu "." vào trước tên.</p>
                        <textarea
                            value={dotNames}
                            onChange={(e) => onDotNamesChange(e.target.value)}
                            placeholder="Mina, Y Bu, John..."
                            className="w-full h-32 bg-gray-900 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition resize-none"
                        />
                        <button onClick={onApplyDotNames} className="mt-3 w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-md transition-colors duration-200">
                            Áp dụng .Tên
                        </button>
                    </div>

                    {/* Glossary */}
                    <div>
                        <h3 className="text-lg font-semibold text-green-400 mb-2">Glossary / Thay thế</h3>
                        <p className="text-sm text-gray-400 mb-3">Mỗi dòng một cặp, dạng <code className="bg-gray-700 px-1 rounded">gốc =&gt; thay thế</code>. Áp dụng sau khi dịch.</p>
                        <textarea
                            value={glossary}
                            onChange={(e) => onGlossaryChange(e.target.value)}
                            placeholder="skill => kỹ năng&#10;attack => tấn công"
                            className="w-full h-32 bg-gray-900 text-white p-3 rounded-lg border border-gray-700 focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition resize-none"
                        />
                         <button onClick={onApplyGlossary} className="mt-3 w-full py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md transition-colors duration-200">
                            Áp dụng Glossary
                        </button>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button onClick={onClose} className="py-2 px-6 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg shadow-md transition-colors duration-200">
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
};