import React from 'react';
import { Voice } from '../types';
import { SpeakerIcon, LoaderIcon } from './icons';

interface VoiceCardProps {
    voice: Voice;
    isSelected: boolean;
    onSelect: (voiceName: Voice['id']) => void;
    onPreview: (voiceName: Voice['id']) => void;
    isPreviewing: boolean;
}

export const VoiceCard: React.FC<VoiceCardProps> = ({ voice, isSelected, onSelect, onPreview, isPreviewing }) => {
    return (
        <div 
            onClick={() => onSelect(voice.id)}
            className={`p-3 rounded-lg ring-2 ring-offset-2 ring-offset-transparent cursor-pointer transition-all duration-200 flex-shrink-0 w-48 h-28 flex flex-col justify-between ${isSelected ? 'ring-purple-500 bg-purple-900/40' : 'ring-gray-700 bg-gray-800 hover:bg-gray-700/50 hover:ring-gray-600'}`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="font-bold text-white">{voice.displayName}</h4>
                    <p className="text-sm text-gray-400">{voice.gender}</p>
                </div>
                <button 
                    onClick={(e) => { e.stopPropagation(); onPreview(voice.id); }} 
                    className={`p-2 rounded-full transition-colors ${isPreviewing ? 'bg-purple-600 text-white' : 'bg-gray-700/70 hover:bg-purple-600 text-gray-300 hover:text-white'}`}
                    title={`Nghe thử giọng ${voice.displayName}`}
                >
                    {isPreviewing ? <LoaderIcon /> : <SpeakerIcon />}
                </button>
            </div>
            <p className="text-xs text-gray-300 line-clamp-2">{voice.description}</p>
        </div>
    );
};