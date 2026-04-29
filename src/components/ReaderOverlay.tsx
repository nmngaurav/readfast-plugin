import React, { useState, useEffect } from 'react';
import { ContentExtractor } from '../services/content-extractor';
import type { Article, ReaderMode } from '../types';
import { Reader } from './Reader/Reader';

const ReaderOverlay: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [article, setArticle] = useState<Article | null>(null);
    const [initialMode, setInitialMode] = useState<ReaderMode>('rsvp');

    useEffect(() => {
        const handleMessage = (request: any, _sender: any, _sendResponse: any) => {
            if (request.action === 'TOGGLE_READER') {
                setIsOpen(prev => {
                    if (!prev) {
                        if (request.mode) setInitialMode(request.mode as ReaderMode);
                        extractContent();
                    }
                    return !prev;
                });
            } else if (request.action === 'OPEN_WITH_CONTENT') {
                if (request.mode) setInitialMode(request.mode as ReaderMode);
                setIsOpen(true);
                setArticle({
                    title: '',
                    content: request.data.content,
                    textContent: request.data.content,
                    url: window.location.href,
                });
            } else if (request.action === 'READ_SELECTION') {
                setIsOpen(true);
                setArticle({
                    title: '',
                    content: request.text,
                    textContent: request.text,
                    url: window.location.href,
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
                setArticle({ ...extracted, title: '', url: window.location.href });
            } else {
                const text = document.body.innerText;
                setArticle({ title: '', content: text, textContent: text });
            }
        } catch (e) {
            console.error('ReadFast: Extraction failed', e);
            const text = document.body.innerText;
            setArticle({ title: '', content: text, textContent: text });
        }
    };

    if (!isOpen) return null;

    return (
        <Reader
            article={article}
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            initialConfig={{ mode: initialMode }}
        />
    );
};

export default ReaderOverlay;
