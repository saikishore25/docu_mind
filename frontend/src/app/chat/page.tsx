
'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import DocumentsSidebar from '@/components/DocumentsSidebar';
import MainChat from '@/components/MainChat';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

import type { DocumentItem, Message, Source } from '@/types';

export default function ChatPage() {
    const { user, signOut } = useAuth();
    const router = useRouter();

    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [question, setQuestion] = useState('');
    const [busy, setBusy] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const [replaceTargetId, setReplaceTargetId] = useState<string>();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    async function loadDocuments() {
        try {
            const result = await api<{ documents: DocumentItem[] }>(
                '/documents'
            );

            setDocuments(result.documents);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load your documents.'
            );
        }
    }

    useEffect(() => {
        void loadDocuments();
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: 'smooth',
        });
    }, [messages]);

    async function uploadDocument(file?: File, replaceId?: string) {
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setError('Only PDF files are supported.');
            return;
        }

        setUploading(true);
        setError('');

        const body = new FormData();
        body.append('file', file);

        if (replaceId) {
            body.append('replaceDocumentId', replaceId);
        }

        try {
            await api('/documents', {
                method: 'POST',
                body,
            });

            await loadDocuments();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to upload this PDF.'
            );
        } finally {
            setUploading(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            setReplaceTargetId(undefined);
        }
    }

    function handleFileChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        void uploadDocument(
            event.target.files?.[0],
            replaceTargetId
        );
    }

    function openUpload(replaceId?: string) {
        setReplaceTargetId(replaceId);
        fileInputRef.current?.click();
    }

    async function deleteDocument(documentId: string) {
        const confirmed = window.confirm(
            'Delete this document and all of its indexed content?'
        );

        if (!confirmed) return;

        try {
            await api(`/documents/${documentId}`, {
                method: 'DELETE',
            });

            setDocuments((current) =>
                current.filter((doc) => doc.id !== documentId)
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to delete this document.'
            );
        }
    }

    async function askQuestion(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || busy) return;

        setQuestion('');

        setMessages((current) => [
            ...current,
            {
                role: 'user',
                content: trimmedQuestion,
            },
        ]);

        setBusy(true);
        setError('');

        try {
            const result = await api<{
                answer: string;
                sources: Source[];
            }>('/chat', {
                method: 'POST',
                body: JSON.stringify({
                    question: trimmedQuestion,
                }),
            });

            setMessages((current) => [
                ...current,
                {
                    role: 'assistant',
                    content: result.answer,
                    sources: result.sources,
                },
            ]);
        } catch (err) {
            setMessages((current) => [
                ...current,
                {
                    role: 'assistant',
                    content:
                        err instanceof Error
                            ? err.message
                            : 'Unable to answer that question.',
                },
            ]);
        } finally {
            setBusy(false);
        }
    }

    async function logout() {
        await signOut();
        router.replace('/login');
    }

    return (
        <div className="flex min-h-screen bg-canvas">

            <DocumentsSidebar
                documents={documents}
                userEmail={user?.email}
                fileInputRef={fileInputRef}
                onUploadClick={openUpload}
                onFileChange={handleFileChange}
                onDelete={deleteDocument}
                onLogout={logout}
            />

            <MainChat
                documents={documents}
                messages={messages}
                question={question}
                busy={busy}
                uploading={uploading}
                error={error}
                bottomRef={bottomRef}
                onQuestionChange={setQuestion}
                onSubmit={askQuestion}
                onUploadClick={() => openUpload()}
            />

        </div>
    );
}
