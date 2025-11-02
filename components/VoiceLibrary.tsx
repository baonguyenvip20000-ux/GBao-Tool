import React from 'react';
import { PREBUILT_VOICES, PrebuiltVoice, Voice } from '../types';
import { VoiceCard } from './VoiceCard';

interface VoiceLibraryProps {
    selectedVoice: PrebuiltVoice;
    onSelectVoice: (voiceName: PrebuiltVoice) => void;
    onPreviewVoice: (voiceName: PrebuiltVoice) => void;
    previewingVoice: PrebuiltVoice | null;
}

const voices: Voice[] = Object.entries(PREBUILT_VOICES).map(([id, data]) => ({
    id: id as PrebuiltVoice,
    ...data
}));


export const VoiceLibrary: React.FC<VoiceLibraryProps> = ({ selectedVoice, onSelectVoice, onPreviewVoice, previewingVoice }) => {
    return (
        <div className="w-full">
            <h3 className="text-lg font-semibold text-gray-300 mb-4 shrink-0">Chọn giọng đọc</h3>
            <div className="flex space-x-4 overflow-x-auto pb-4 voice-scrollbar">
                {voices.map(voice => (
                    <VoiceCard 
                        key={voice.id}
                        voice={voice}
                        isSelected={selectedVoice === voice.id}
                        onSelect={onSelectVoice}
                        onPreview={onPreviewVoice}
                        isPreviewing={previewingVoice === voice.id}
                    />
                ))}
            </div>
        </div>
    );
};