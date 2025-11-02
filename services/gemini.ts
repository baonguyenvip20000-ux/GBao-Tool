import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SRTBlock, TargetLanguage, TARGET_LANGUAGES, PrebuiltVoice } from "../types";

const CHUNK_SIZE = 50; // Number of SRT blocks per API call

const getAi = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey });
}

const responseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.NUMBER },
            text: { type: Type.STRING },
        },
        required: ['id', 'text'],
    },
};

export const translateSrtBlocks = async (
    blocks: SRTBlock[],
    targetLang: TargetLanguage,
    userConstraints: string,
    onProgress: (progress: number) => void,
    signal?: AbortSignal
): Promise<SRTBlock[]> => {
    const ai = getAi();
    const translatedBlocks: SRTBlock[] = [];
    const totalChunks = Math.ceil(blocks.length / CHUNK_SIZE);

    for (let i = 0; i < blocks.length; i += CHUNK_SIZE) {
        if (signal?.aborted) throw new Error('Operation aborted');

        const chunk = blocks.slice(i, i + CHUNK_SIZE);
        const chunkToTranslate = chunk.map(b => ({ id: b.id, text: b.text }));
        
        const systemInstruction = `You are an expert SRT subtitle translator. Translate the 'text' field for each object in the provided JSON array accurately, naturally, and contextually.
- Strictly maintain the original meaning, line breaks, and sentence structure within each 'text' field.
- If the user provides constraints, follow them strictly.
- Return a valid JSON array with the same structure, containing only the translated text. Do not add any extra explanations or text outside the JSON structure.
- Target Language: ${TARGET_LANGUAGES[targetLang]}
- User Constraints: ${userConstraints || 'None'}`;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: JSON.stringify(chunkToTranslate),
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema,
                },
            });

            if (signal?.aborted) throw new Error('Operation aborted');
            
            const responseText = response.text.trim();
            const translatedChunk = JSON.parse(responseText) as { id: number; text: string }[];
            
            const mergedChunk = chunk.map(originalBlock => {
                const translated = translatedChunk.find(t => t.id === originalBlock.id);
                return {
                    ...originalBlock,
                    text: translated ? translated.text : `_TRANSLATION_ERROR_ID_${originalBlock.id}_`,
                };
            });
            
            translatedBlocks.push(...mergedChunk);

            const progress = Math.round(((i + CHUNK_SIZE) / blocks.length) * 100);
            onProgress(Math.min(progress, 100));

        } catch (error) {
            console.error("Error with Gemini API call for chunk:", chunk, error);
            const erroredBlocks = chunk.map(b => ({ ...b, text: `_TRANSLATION_FAILED_FOR_BLOCK_${b.id}_` }));
            translatedBlocks.push(...erroredBlocks);
            throw error;
        }
    }
    
    return translatedBlocks.sort((a,b) => a.id - b.id);
};

export const translateText = async (
    text: string,
    targetLang: TargetLanguage,
    sourceLang: TargetLanguage | 'auto' = 'auto'
): Promise<string> => {
    if (!text) return '';
    const ai = getAi();

    const sourceLangText = sourceLang === 'auto' ? 'auto-detect' : TARGET_LANGUAGES[sourceLang];
    
    const prompt = `Translate the following text from ${sourceLangText} to ${TARGET_LANGUAGES[targetLang]}. Respond only with the translated text, without any additional comments or formatting.\n\nText to translate:\n"""\n${text}\n"""`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text.trim();
};


export const generateSpeech = async (text: string, voiceName: PrebuiltVoice): Promise<string> => {
    if (!text) {
        throw new Error("Input text cannot be empty.");
    }
    const ai = getAi();

    const prompt = `Hãy đọc đoạn văn bản sau bằng giọng Việt Nam một cách tự nhiên và truyền cảm: ${text}`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("No audio data received from API.");
    }
    return base64Audio;
};
