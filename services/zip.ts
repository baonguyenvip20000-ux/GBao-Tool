
import { TranslationFile, TargetLanguage } from '../types';
import { serializeSrt } from './srt';

declare const JSZip: any;

export const createZip = async (files: TranslationFile[], targetLang: TargetLanguage) => {
    if (typeof JSZip === 'undefined') {
        alert('Could not create ZIP file. JSZip library not found.');
        return;
    }
    const zip = new JSZip();

    files.forEach(file => {
        if (file.translatedSrt.length > 0) {
            const content = serializeSrt(file.translatedSrt);
            const originalName = file.file.name.replace(/\.srt$/i, '');
            const newFileName = `${originalName}.${targetLang}.srt`;
            zip.file(newFileName, content);
        }
    });

    try {
        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `translated_srts_${new Date().toISOString()}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Error creating ZIP file:", error);
        alert('Có lỗi xảy ra khi tạo tệp ZIP.');
    }
};
