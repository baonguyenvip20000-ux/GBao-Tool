
import React, { useState, useRef, useEffect, useCallback } from 'react';
// FIX: Removed unused and non-existent `VideoIcon` import to fix build error.
import { UploadIcon, LoaderIcon, PlayIcon, PauseIcon, DownloadIcon } from './icons';

// Make FFmpeg available in the component scope
declare const FFmpeg: any;

const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const milliseconds = Math.floor((time % 1) * 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
};

export const VideoEditor: React.FC = () => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoSrc, setVideoSrc] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    
    const [trimStart, setTrimStart] = useState(0);
    const [trimEnd, setTrimEnd] = useState(0);

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    const videoRef = useRef<HTMLVideoElement>(null);
    const ffmpegRef = useRef<any>(null);

    const loadFFmpeg = async () => {
        if (ffmpegRef.current) return ffmpegRef.current;
        const ffmpeg = new FFmpeg.FFmpeg();
        ffmpeg.on('log', ({ message }: { message: string }) => {
            console.log(message);
        });
        ffmpeg.on('progress', ({ progress, time }: { progress: number, time: number }) => {
             setLoadingMessage(`Đang xử lý: ${Math.round(progress * 100)}% (Thời gian: ${formatTime(time / 1000000)})`);
        });

        setLoadingMessage('Đang tải thư viện xử lý video (FFmpeg)...');
        await ffmpeg.load({
             coreURL: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.js",
        });
        ffmpegRef.current = ffmpeg;
        return ffmpeg;
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setVideoFile(file);
            const url = URL.createObjectURL(file);
            setVideoSrc(url);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            const videoDuration = videoRef.current.duration;
            setDuration(videoDuration);
            setTrimEnd(videoDuration);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;
            setCurrentTime(current);
            if (current >= trimEnd) {
                videoRef.current.currentTime = trimStart;
            }
        }
    };

    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTrim = async () => {
        if (!videoFile) return;

        setIsLoading(true);
        setLoadingMessage('Bắt đầu xử lý...');
        try {
            const ffmpeg = await loadFFmpeg();
            const inputFileName = 'input.mp4';
            const outputFileName = `trimmed_${Date.now()}.mp4`;

            setLoadingMessage('Đang ghi tệp vào bộ nhớ...');
            await ffmpeg.writeFile(inputFileName, new Uint8Array(await videoFile.arrayBuffer()));

            setLoadingMessage('Đang thực hiện lệnh cắt video...');
            await ffmpeg.exec([
                '-i', inputFileName,
                '-ss', formatTime(trimStart),
                '-to', formatTime(trimEnd),
                '-c', 'copy', // Use stream copy for speed, avoids re-encoding
                outputFileName
            ]);
            
            setLoadingMessage('Đang đọc kết quả...');
            const data = await ffmpeg.readFile(outputFileName);

            const blob = new Blob([(data as Uint8Array).buffer], { type: 'video/mp4' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = outputFileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            setLoadingMessage('Hoàn thành!');

        } catch (error) {
            console.error("FFmpeg error:", error);
            setLoadingMessage(`Lỗi: ${error}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderContent = () => {
        if (!videoFile || !videoSrc) {
            return (
                <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-850 rounded-2xl border-2 border-dashed border-gray-700 min-h-[400px]">
                    <label htmlFor="video-upload" className="cursor-pointer">
                        <div className="p-4 bg-purple-900/30 rounded-full mb-4">
                            <UploadIcon className="w-10 h-10 text-purple-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mt-4 mb-2">Tải lên Video để Chỉnh sửa</h3>
                        <p className="text-gray-400 max-w-md">Chọn một tệp video từ máy tính của bạn để bắt đầu cắt ghép.</p>
                    </label>
                    <input id="video-upload" type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
                </div>
            );
        }

        return (
             <div className="flex flex-col gap-6">
                <div className="relative">
                     <video
                        ref={videoRef}
                        src={videoSrc}
                        className="w-full rounded-lg bg-black"
                        onLoadedMetadata={handleLoadedMetadata}
                        onTimeUpdate={handleTimeUpdate}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                     />
                     <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-2 flex items-center justify-between">
                         <button onClick={handlePlayPause} className="p-2 text-white hover:text-purple-400">
                             {isPlaying ? <PauseIcon /> : <PlayIcon />}
                         </button>
                         <div className="text-white font-mono text-sm">
                            {formatTime(currentTime)} / {formatTime(duration)}
                         </div>
                     </div>
                </div>

                {/* Timeline and Trimming controls */}
                <div className="bg-gray-850 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Cắt Video</h3>
                    <div className="w-full h-8 bg-gray-700 rounded-md relative flex items-center">
                        {/* Progress Bar */}
                        <div className="h-full bg-purple-800 rounded-md" style={{ width: `${(currentTime / duration) * 100}%` }}></div>
                        {/* Trim Selection */}
                        <div className="absolute top-0 bottom-0 bg-purple-500/30" style={{ left: `${(trimStart / duration) * 100}%`, right: `${100 - (trimEnd / duration) * 100}%` }}></div>
                    </div>
                     <div className="flex justify-between mt-2 text-xs font-mono text-gray-400">
                        <span>{formatTime(trimStart)}</span>
                        <span>{formatTime(trimEnd)}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Bắt đầu</label>
                            <input
                                type="range"
                                min="0"
                                max={duration}
                                step="0.01"
                                value={trimStart}
                                onChange={e => {
                                    const newStart = parseFloat(e.target.value);
                                    if (newStart < trimEnd) setTrimStart(newStart);
                                }}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Kết thúc</label>
                            <input
                                type="range"
                                min="0"
                                max={duration}
                                step="0.01"
                                value={trimEnd}
                                onChange={e => {
                                    const newEnd = parseFloat(e.target.value);
                                    if (newEnd > trimStart) setTrimEnd(newEnd);
                                }}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                            />
                        </div>
                    </div>
                </div>
                
                <div className="pt-4 border-t border-gray-800 flex flex-col items-center">
                    {isLoading ? (
                        <div className="text-center">
                            <LoaderIcon className="w-8 h-8 mx-auto mb-2" />
                            <p className="font-semibold text-white">{loadingMessage}</p>
                        </div>
                    ) : (
                        <button
                            onClick={handleTrim}
                            className="w-full max-w-xs px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2"
                        >
                            <DownloadIcon /> Xuất Video Đã Cắt
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl shadow-2xl border border-gray-800/50">
            {renderContent()}
        </div>
    );
};