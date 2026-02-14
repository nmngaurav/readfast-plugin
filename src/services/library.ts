import { v4 as uuidv4 } from 'uuid';

export interface Book {
    id: string;
    title: string;
    content: string; // Full text content
    textContent: string; // Plain text (same as content for now)
    progress: number; // 0-100
    lastRead: number; // timestamp
    author?: string;
    description?: string;
    coverUrl?: string; // Optional cover
}

const STORAGE_KEY = 'readfast_library';

export class LibraryService {
    static async getBooks(): Promise<Book[]> {
        const result = await chrome.storage.local.get(STORAGE_KEY);
        return (result[STORAGE_KEY] as Book[]) || [];
    }

    static async getBook(id: string): Promise<Book | undefined> {
        const books = await this.getBooks();
        return books.find(b => b.id === id);
    }

    static async addBook(book: Omit<Book, 'id' | 'lastRead'>): Promise<Book> {
        const books = await this.getBooks();
        const newBook: Book = {
            ...book,
            id: uuidv4(),
            lastRead: Date.now(),
            progress: 0
        };
        const updatedBooks = [newBook, ...books];
        await chrome.storage.local.set({ [STORAGE_KEY]: updatedBooks });
        return newBook;
    }

    static async updateProgress(id: string, progress: number): Promise<void> {
        const books = await this.getBooks();
        const updatedBooks = books.map(b =>
            b.id === id ? { ...b, progress, lastRead: Date.now() } : b
        );
        await chrome.storage.local.set({ [STORAGE_KEY]: updatedBooks });
    }

    static async deleteBook(id: string): Promise<void> {
        const books = await this.getBooks();
        const updatedBooks = books.filter(b => b.id !== id);
        await chrome.storage.local.set({ [STORAGE_KEY]: updatedBooks });
    }

    static async clearLibrary(): Promise<void> {
        await chrome.storage.local.remove(STORAGE_KEY);
    }
}
