import { Readability } from '@mozilla/readability';
import DOMPurify from 'dompurify';

export interface ExtractedContent {
    title: string;
    content: string;
    textContent: string;
    byline?: string;
    siteName?: string;
}

export class ContentExtractor {
    static extractFromDocument(doc: Document): ExtractedContent | null {
        // Clone the document to avoid modifying the actual page during parsing
        const clone = doc.cloneNode(true) as Document;

        const reader = new Readability(clone, {
            charThreshold: 200, // Minimum content length
        });

        const article = reader.parse();

        if (!article) return null;

        // Sanitize content
        const cleanHtml = article.content ? DOMPurify.sanitize(article.content) : '';

        return {
            title: article.title || 'Untitled',
            content: cleanHtml || '',
            textContent: article.textContent || '',
            byline: article.byline || undefined,
            siteName: article.siteName || undefined
        };
    }
}
