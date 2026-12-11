export interface User {
    id: string;
    email: string;
}

export interface DocumentItem {
    id: string;
    name: string;
    size: number;
    status: 'processing' | 'ready' | 'failed';
    errorMessage?: string | null;
    createdAt: string;
    _count: {
        chunks: number;
    };
}

export interface Source {
    id: string;
    documentId: string;
    documentName: string;
    pageNumber: number;
    excerpt: string;
    sourceNumber: number;
}

export interface Message {
    role: 'user' | 'assistant';
    content: string;
    sources?: Source[];
}
