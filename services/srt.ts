
import { SRTBlock } from '../types';

export const parseSrt = (text: string): SRTBlock[] => {
    const blocks: SRTBlock[] = [];
    const blockRegex = /(\d+)\s*\n(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})\s*\n([\s\S]*?(?=\n\n|\n*$))/g;
    
    let match;
    let idCounter = 0;
    while ((match = blockRegex.exec(text)) !== null) {
        blocks.push({
            id: idCounter++,
            index: parseInt(match[1], 10),
            timecode: `${match[2]} --> ${match[3]}`,
            text: match[4].trim(),
        });
    }
    return blocks;
};

export const serializeSrt = (blocks: SRTBlock[]): string => {
    return blocks
        .sort((a, b) => a.index - b.index)
        .map(block => `${block.index}\n${block.timecode}\n${block.text}`)
        .join('\n\n');
};
