import React from 'react';

export const TextTransformer = {
    transform(text: string, type: 'normal' | 'bionic' | 'half-bold'): React.ReactNode {
        if (type === 'normal' || !text) return text;

        if (type === 'bionic') {
            return text.split(' ').map((word, i) => {
                if (word.length === 0) return ' ';
                // Bold first 1-3 chars depending on length
                let boldLen = 1;
                if (word.length > 3) boldLen = 2;
                if (word.length > 5) boldLen = 3;
                if (word.length > 9) boldLen = 4;

                const boldPart = word.substring(0, boldLen);
                const rest = word.substring(boldLen);

                return (
                    <span key={i}>
                        <span style={{ fontWeight: 700 }}>{boldPart}</span>
                        <span style={{ fontWeight: 250 }}>{rest}</span>{' '}
                    </span>
                );
            });
        }

        if (type === 'half-bold') {
            return text.split(' ').map((word, i) => {
                if (word.length === 0) return ' ';
                const mid = Math.ceil(word.length / 2);

                return (
                    <span key={i}>
                        <span className="font-bold">{word.substring(0, mid)}</span>
                        <span className="opacity-80">{word.substring(mid)}</span>{' '}
                    </span>
                );
            });
        }

        return text;
    }
};
