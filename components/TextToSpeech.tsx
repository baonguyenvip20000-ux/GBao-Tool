import React, { useState, useRef } from 'react';
import { generateSpeech } from '../services/gemini';
import { decode, decodeAudioData, playAudio, createWavBlob } from '../services/audio';
import { PrebuiltVoice } from '../types';
import { VoiceLibrary } from './VoiceLibrary';
import { LoaderIcon, PlayIcon, PauseIcon, DownloadIcon } from './icons';

const MAX_TTS_CHARACTERS = 1000000;

export const TextToSpeech: React.FC = () => {
    const [text, setText] = useState('');
    const [selectedVoice, setSelectedVoice] = useState<PrebuiltVoice>('Kore');
    const [isLoading, setIsLoading] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [pitch, setPitch] = useState(0);
    const [previewingVoice, setPreviewingVoice] = useState<PrebuiltVoice | null>(null);
    
    const audioBufferRef = useRef<AudioBuffer | null>(null);
    const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
    const decodedBytesRef = useRef<Uint8Array | null>(null);
    const previewSourceRef = useRef<AudioBufferSourceNode | null>(null);

    const isOverLimit = text.length > MAX_TTS_CHARACTERS;

    const stopPlayback = () => {
        if (audioSourceRef.current) {
            audioSourceRef.current.stop();
            audioSourceRef.current = null;
        }
        setIsPlaying(false);
    };
    
    const stopPreviewPlayback = () => {
        if (previewSourceRef.current) {
            previewSourceRef.current.onended = null;
            previewSourceRef.current.stop();
            previewSourceRef.current = null;
        }
        if (previewingVoice) {
            setPreviewingVoice(null);
        }
    };

    const playPlayback = (buffer: AudioBuffer) => {
        if (audioSourceRef.current) {
            audioSourceRef.current.stop();
        }
        const source = playAudio(buffer, playbackRate, pitch);
        source.onended = () => setIsPlaying(false);
        audioSourceRef.current = source;
        setIsPlaying(true);
    };

    const handleGenerateAndPlay = async () => {
        if (!text.trim() || isOverLimit) {
            if(isOverLimit) setError(`Văn bản không được vượt quá ${MAX_TTS_CHARACTERS.toLocaleString()} ký tự.`);
            else setError('Vui lòng nhập văn bản để tạo giọng nói.');
            return;
        }
        if (!process.env.API_KEY) {
            setError("Lỗi: Không tìm thấy khóa API của Gemini.");
            return;
        }

        setIsLoading(true);
        setError(null);
        stopPlayback();
        stopPreviewPlayback();

        try {
            const base64Audio = await generateSpeech(text, selectedVoice);
            const decodedBytes = decode(base64Audio);
            const audioBuffer = await decodeAudioData(decodedBytes);
            
            audioBufferRef.current = audioBuffer;
            decodedBytesRef.current = decodedBytes;
            
            playPlayback(audioBuffer);

        } catch (err) {
            console.error("Speech Generation Error:", err);
            setError("Không thể tạo âm thanh. Vui lòng thử lại.");
            audioBufferRef.current = null;
            decodedBytesRef.current = null;
        } finally {
            setIsLoading(false);
        }
    };

    const handlePreviewVoice = async (voiceName: PrebuiltVoice) => {
        if (previewingVoice === voiceName) {
            stopPreviewPlayback();
            return;
        }

        stopPlayback();
        stopPreviewPlayback();
        setError(null);
        setPreviewingVoice(voiceName);

        try {
            const base64Audio = await generateSpeech("Xin chào, đây là giọng nói của tôi.", voiceName);
            const decodedBytes = decode(base64Audio);
            const audioBuffer = await decodeAudioData(decodedBytes);
            
            const source = playAudio(audioBuffer, 1, 0); // Play preview at normal speed/pitch
            source.onended = () => {
                previewSourceRef.current = null;
                // Only clear state if this is still the active preview to avoid race conditions
                if (previewingVoice === voiceName) {
                    setPreviewingVoice(null);
                }
            };
            previewSourceRef.current = source;

        } catch (err) {
            console.error("Speech Preview Error:", err);
            setError("Không thể tạo âm thanh xem trước. Vui lòng thử lại.");
            if (previewingVoice === voiceName) {
                setPreviewingVoice(null);
            }
        }
    };
    
    const handlePlayPause = () => {
        stopPreviewPlayback();
        if (isPlaying) {
            stopPlayback();
        } else if (audioBufferRef.current) {
            playPlayback(audioBufferRef.current);
        } else {
            handleGenerateAndPlay();
        }
    };
    
    const handleDownload = () => {
        if (!decodedBytesRef.current) {
            setError("Vui lòng tạo âm thanh trước khi tải xuống.");
            return;
        }
        
        try {
            const blob = createWavBlob(decodedBytesRef.current);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `speech_${selectedVoice}.wav`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Download Error:", err);
            setError("Không thể chuẩn bị âm thanh để tải xuống.");
        }
    };

    return (
        <div className="bg-gray-950/50 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-2xl border border-gray-800/50">
            <div className="flex flex-col space-y-8">

                {/* Top Row: Voice Library */}
                <div>
                    <VoiceLibrary 
                        selectedVoice={selectedVoice}
                        onSelectVoice={(voice) => {
                            stopPreviewPlayback();
                            setSelectedVoice(voice);
                        }}
                        onPreviewVoice={handlePreviewVoice}
                        previewingVoice={previewingVoice}
                    />
                </div>

                {/* Bottom Row: Editor & Controls */}
                <div className="flex flex-col space-y-6">
                    <div className="flex-grow flex flex-col" style={{ minHeight: '250px' }}>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Nhập văn bản bạn muốn chuyển thành giọng nói ở đây..."
                            className="w-full flex-grow bg-gray-800 text-white p-4 rounded-lg border border-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition resize-y"
                        />
                         <div className={`mt-2 text-right text-sm font-medium transition-colors ${isOverLimit ? 'text-red-400' : 'text-gray-400'}`}>
                            <span>Ký tự: {text.length.toLocaleString()} / {MAX_TTS_CHARACTERS.toLocaleString()}</span>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center p-4 bg-gray-900/50 rounded-lg">
                        <div>
                            <label htmlFor="rate" className="block text-sm font-medium text-gray-400 mb-1">Tốc độ ({playbackRate.toFixed(2)}x)</label>
                            <input
                                id="rate"
                                type="range"
                                min="0.5"
                                max="2"
                                step="0.05"
                                value={playbackRate}
                                onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                            />
                        </div>
                        <div>
                            <label htmlFor="pitch" className="block text-sm font-medium text-gray-400 mb-1">Cao độ ({pitch.toFixed(0)})</label>
                            <input
                                id="pitch"
                                type="range"
                                min="-200"
                                max="200"
                                step="10"
                                value={pitch}
                                onChange={(e) => setPitch(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                            />
                        </div>
                    </div>

                    {error && <p className="text-red-400 text-center">{error}</p>}

                    <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-gray-800">
                        <button
                            onClick={handlePlayPause}
                            disabled={isLoading || isOverLimit || !text.trim()}
                            className="flex items-center justify-center gap-3 w-full sm:w-52 px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-lg shadow-lg disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200"
                        >
                            {isLoading ? <LoaderIcon /> : (isPlaying ? <PauseIcon /> : <PlayIcon />) }
                            <span>{isLoading ? 'Đang tạo...' : (isPlaying ? 'Tạm dừng' : (audioBufferRef.current ? 'Phát lại' : 'Phát'))}</span>
                        </button>
                        <button
                            onClick={handleDownload}
                            disabled={isLoading || !audioBufferRef.current}
                            className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600/90 hover:bg-green-600 border border-green-500/50 text-white font-semibold rounded-lg shadow-md disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                        >
                            <DownloadIcon />
                            <span>Tải xuống (.wav)</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};