import React from 'react';
import { Tab } from '../App';

interface ToolbarTabsProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

const tabs: { id: Tab; name: string }[] = [
    { id: 'srt', name: 'Dịch Phụ đề' },
    { id: 'text', name: 'Dịch Văn bản' },
    { id: 'tts', name: 'TTS' },
];

export const ToolbarTabs: React.FC<ToolbarTabsProps> = ({ activeTab, setActiveTab }) => {
    return (
        <div className="flex space-x-2 bg-gray-900/60 p-1.5 rounded-xl w-full sm:w-auto mx-auto sm:mx-0 border border-gray-700/50">
            {tabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                    <button 
                        key={tab.id} 
                        onClick={() => setActiveTab(tab.id)} 
                        className={`relative flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 whitespace-nowrap w-full
                        ${isActive 
                            ? 'bg-purple-600 text-white shadow-md' 
                            : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                    >
                        <span>{tab.name}</span>
                    </button>
                );
            })}
        </div>
    );
};