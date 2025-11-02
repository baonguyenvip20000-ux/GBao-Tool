// Fix: Correct typo from Uint8Aray to Uint8Array
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

const SAMPLE_RATE = 24000;
const CHANNELS = 1;
let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext => {
    if (!audioContext || audioContext.state === 'closed') {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: SAMPLE_RATE });
    }
    return audioContext;
};

export async function decodeAudioData(data: Uint8Array): Promise<AudioBuffer> {
  const ctx = getAudioContext();
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / CHANNELS;
  const buffer = ctx.createBuffer(CHANNELS, frameCount, SAMPLE_RATE);

  for (let channel = 0; channel < CHANNELS; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * CHANNELS + channel] / 32768.0;
    }
  }
  return buffer;
}


export const playAudio = (audioBuffer: AudioBuffer, rate: number, pitch: number): AudioBufferSourceNode => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
        ctx.resume();
    }
    
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.value = rate;
    source.detune.value = pitch;
    source.connect(ctx.destination);
    source.start();
    return source;
};


function writeString(view: DataView, offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
    }
}

export const createWavBlob = (decodedBytes: Uint8Array): Blob => {
    const numChannels = CHANNELS;
    const sampleRate = SAMPLE_RATE;
    const bitsPerSample = 16;
    const dataLength = decodedBytes.length;

    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    // RIFF header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(view, 8, 'WAVE');

    // fmt chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true); // byte rate
    view.setUint16(32, numChannels * (bitsPerSample / 8), true); // block align
    view.setUint16(34, bitsPerSample, true);

    // data chunk
    writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write PCM data
    for (let i = 0; i < dataLength; i++) {
        view.setUint8(44 + i, decodedBytes[i]);
    }

    return new Blob([view], { type: 'audio/wav' });
};