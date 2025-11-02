// FIX: Removed erroneous self-import of SRTBlock and duplicate srt parser functions.
// This file should only contain type definitions and constants.
export interface SRTBlock {
    id: number;
    index: number;
    timecode: string;
    text: string;
}

export enum TranslationStatus {
    PENDING = 'Pending',
    TRANSLATING = 'Translating',
    COMPLETED = 'Completed',
    ERROR = 'Error',
}

export interface TranslationFile {
    id: string;
    file: File;
    status: TranslationStatus;
    progress: number;
    originalSrt: SRTBlock[];
    translatedSrt: SRTBlock[];
}

export const TARGET_LANGUAGES = {
    'en': 'English',
    'vi': 'Vietnamese',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'ja': 'Japanese',
    'ko': 'Korean',
    'zh': 'Chinese (Simplified)',
    'ru': 'Russian',
    'ar': 'Arabic',
    'pt': 'Portuguese',
    'it': 'Italian',
    'id': 'Indonesian',
    'th': 'Thai',
};

export type TargetLanguage = keyof typeof TARGET_LANGUAGES;

export const PREBUILT_VOICES = {
    // Giọng Nữ
    'Kore':       { displayName: 'Thanh Mai',    gender: 'Nữ', description: 'Giọng đọc chuyên nghiệp, trầm ấm.' },
    'Zephyr':     { displayName: 'Mai Phương',   gender: 'Nữ', description: 'Giọng đọc trong trẻo, nhẹ nhàng.' },
    'callirrhoe': { displayName: 'Hà Thu',      gender: 'Nữ', description: 'Giọng đọc ngọt ngào, duyên dáng.' },
    'despina':    { displayName: 'Thảo My',      gender: 'Nữ', description: 'Giọng đọc trẻ trung, hiện đại.' },
    'alnilam':    { displayName: 'Thanh Trúc',     gender: 'Nữ', description: 'Giọng đọc thanh lịch, tự tin.' },
    'achird':     { displayName: 'Gia Hân',        gender: 'Nữ', description: 'Giọng đọc mềm mại, truyền cảm.' },
    'leda':       { displayName: 'Tú Anh',        gender: 'Nữ', description: 'Giọng đọc rõ ràng, tươi sáng.'},
    'laomedeia':  { displayName: 'Ngọc Lan',       gender: 'Nữ', description: 'Giọng đọc điềm tĩnh, ấm áp.'},
    
    // Giọng Nam
    'Fenrir':     { displayName: 'Hoàng Dũng',     gender: 'Nam', description: 'Giọng đọc ấm áp, tường thuật.' },
    'gacrux':     { displayName: 'Bảo Long',       gender: 'Nam', description: 'Giọng đọc mạnh mẽ, hùng hồn.' },
    'umbriel':    { displayName: 'Tuấn Anh',    gender: 'Nam', description: 'Giọng đọc rõ ràng, dứt khoát.' },
    'Charon':     { displayName: 'Gia Bảo',        gender: 'Nam', description: 'Giọng đọc sâu lắng, uy quyền.' },
    'Puck':       { displayName: 'Minh Quang',  gender: 'Nam', description: 'Giọng đọc thân thiện, năng động.' },
    'achernar':   { displayName: 'Đức Huy',        gender: 'Nam', description: 'Giọng đọc tự tin, lôi cuốn.'},
    'orus':       { displayName: 'Thế Vinh',       gender: 'Nam', description: 'Giọng đọc chững chạc, đáng tin cậy.'},
    'iapetus':    { displayName: 'Quốc Tuấn',      gender: 'Nam', description: 'Giọng đọc trầm, kể chuyện.'},
};

export type PrebuiltVoice = keyof typeof PREBUILT_VOICES;

export interface Voice {
    id: PrebuiltVoice;
    displayName: string;
    gender: string;
    description: string;
}
