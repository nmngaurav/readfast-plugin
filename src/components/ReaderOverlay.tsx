import React, { useState, useEffect } from 'react';
import { ContentExtractor } from '../services/content-extractor';
import type { Article } from '../types';
import { Reader } from './Reader/Reader';

const ReaderOverlay: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [article, setArticle] = useState<Article | null>(null);

    // Extraction & Initialization
    useEffect(() => {
        const handleMessage = (request: any, _sender: any, _sendResponse: any) => {
            if (request.action === 'TOGGLE_READER') {
                setIsOpen(prev => {
                    if (!prev) {
                        extractContent();
                    }
                    return !prev;
                });
            } else if (request.action === 'OPEN_WITH_CONTENT') {
                setIsOpen(true);
                setArticle({
                    title: request.data.title,
                    content: request.data.content,
                    textContent: request.data.content,
                    url: window.location.href
                });
            } else if (request.action === 'READ_SELECTION') {
                setIsOpen(true);
                setArticle({
                    title: 'Selected Text',
                    content: request.text,
                    textContent: request.text,
                    url: window.location.href
                });
            }
        };
        chrome.runtime.onMessage.addListener(handleMessage);
        return () => chrome.runtime.onMessage.removeListener(handleMessage);
    }, []);

    const extractContent = () => {
        try {
            const extracted = ContentExtractor.extractFromDocument(document);
            if (extracted) {
                setArticle({ ...extracted, url: window.location.href });
            } else {
                // Fallback
                const text = document.body.innerText;
                setArticle({ title: document.title, content: text, textContent: text });
            }
        } catch (e) {
            console.error("ReadFast: Extraction failed", e);
            const text = document.body.innerText;
            setArticle({ title: document.title, content: text, textContent: text });
        }
    };

    if (!isOpen) return null;

    return (
        <Reader
            article={article}
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
        />
    );
};

export default ReaderOverlay;
