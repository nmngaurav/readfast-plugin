import React, { useState, useEffect, useRef } from 'react';
import { Book as BookIcon, Upload, Trash2, Plus, FileText } from 'lucide-react';
import { LibraryService, type Book } from '../services/library';
import { Reader } from '../components/Reader/Reader';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
).toString();

const Dashboard: React.FC = () => {
    const [books, setBooks] = useState<Book[]>([]);
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadBooks();
    }, []);

    const loadBooks = async () => {
        const loadedBooks = await LibraryService.getBooks();
        setBooks(loadedBooks);
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this book?')) {
            await LibraryService.deleteBook(id);
            loadBooks();
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        try {
            if (file.type === 'application/pdf') {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                let fullText = '';

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map((item: any) => item.str).join(' ');
                    fullText += pageText + '\n\n';
                }

                await LibraryService.addBook({
                    title: file.name.replace('.pdf', ''),
                    content: fullText,
                    textContent: fullText,
                    progress: 0,
                    description: `Imported PDF - ${pdf.numPages} pages`
                });
                loadBooks();
            } else {
                alert('Only PDF files are supported currently.');
            }
        } catch (error) {
            console.error('Import failed', error);
            alert('Failed to import file.');
        } finally {
            setIsImporting(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleAddSample = async () => {
        await LibraryService.addBook({
            title: "The Art of Speed Reading",
            content: "Speed reading is a skill that allows you to absorb information faster... (Sample Content)",
            textContent: "Speed reading is a skill that allows you to absorb information faster... (Sample Content)",
            progress: 0,
            description: "A sample guide to get you started."
        });
        loadBooks();
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <BookIcon className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-xl font-bold">ReadFast Library</h1>
                    </div>
                    <div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept=".pdf"
                            onChange={handleFileChange}
                        />
                        <button
                            onClick={handleImportClick}
                            disabled={isImporting}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            <Upload className="w-5 h-5" />
                            {isImporting ? 'Importing...' : 'Import PDF'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-6 py-8">
                {books.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                        <div className="bg-slate-50 p-6 rounded-full mb-6">
                            <FileText className="w-12 h-12 text-slate-400" />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-700 mb-2">No items in library</h2>
                        <p className="text-slate-500 mb-8 max-w-sm text-center">Import a PDF, EPUB, or generate generic content to get started.</p>
                        <button
                            onClick={handleAddSample}
                            className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            Add Sample Book
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {books.map(book => (
                            <div
                                key={book.id}
                                onClick={() => setSelectedBook(book)}
                                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer group relative"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <BookIcon className="w-8 h-8 text-blue-600" />
                                    </div>
                                    <button
                                        onClick={(e) => handleDelete(e, book.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <h3 className="font-semibold text-lg text-slate-900 mb-1 line-clamp-1">{book.title}</h3>
                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{book.description || book.content.substring(0, 100)}...</p>

                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                                    <span className="text-xs font-medium text-slate-500">{book.progress}% Complete</span>
                                    <span className="text-xs text-slate-400">{new Date(book.lastRead).toLocaleDateString()}</span>
                                </div>

                                <div className="absolute inset-0 bg-black/0 group-hover:bg-blue-600/5 rounded-xl transition-colors pointer-events-none" />
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Reader Overlay for Selected Book */}
            {selectedBook && (
                <div className="fixed inset-0 z-50">
                    <Reader
                        article={selectedBook}
                        isOpen={true}
                        onClose={() => setSelectedBook(null)}
                    />
                </div>
            )}
        </div>
    );
};

export default Dashboard;
