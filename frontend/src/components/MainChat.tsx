
'use client';

import {
    LoaderCircle,
    ShieldCheck,
    Upload,
    Send,
} from 'lucide-react';

import type { FormEvent, RefObject } from 'react';
import type { DocumentItem, Message } from '@/types';

interface MainChatProps {
    documents: DocumentItem[];
    messages: Message[];
    question: string;
    busy: boolean;
    uploading: boolean;
    error: string;
    bottomRef: RefObject<HTMLDivElement | null>;
    onQuestionChange: (value: string) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onUploadClick: () => void;
}

export default function MainChat({
    documents,
    messages,
    question,
    busy,
    uploading,
    error,
    bottomRef,
    onQuestionChange,
    onSubmit,
    onUploadClick,
}: MainChatProps) {
    const hasReadyDocuments = documents.some(
        (document) => document.status === 'ready'
    );

    return (
        <main className="flex min-w-0 flex-1 flex-col">

            {/* Header */}
            <header className="flex items-center justify-between border-b border-line bg-white px-5 py-4 lg:px-8">
                <div>
                    <h1 className="font-semibold">Document assistant</h1>
                    <p className="text-xs text-muted">
                        Ask questions. Get answers with sources.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-xs text-brand">
                    <ShieldCheck size={14} />
                    Private &amp; secure
                </div>
            </header>

            {/* Chat Content */}
            <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 md:px-8">

                <div className="mb-7">
                    <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand">
                        Your knowledge, connected
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
                        What would you like to know?
                    </h2>

                    <p className="mt-2 text-sm text-muted">
                        Ask a question about your uploaded PDFs. Answers include
                        page-level sources.
                    </p>
                </div>

                {/* Empty Document State */}
                {documents.length === 0 && (
                    <div className="mb-6 rounded-2xl border border-dashed border-line bg-white p-7 text-center">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-soft text-brand">
                            <Upload />
                        </div>

                        <h3 className="mt-4 font-semibold">
                            Start with a document
                        </h3>

                        <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted">
                            Upload a PDF to create a searchable knowledge base.
                            Your files are only visible to your account.
                        </p>

                        <button
                            onClick={onUploadClick}
                            className="mt-4 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white"
                        >
                            Choose PDF
                        </button>
                    </div>
                )}

                {/* Upload Status */}
                {uploading && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-white p-3 text-sm text-muted">
                        <LoaderCircle className="animate-spin" size={16} />
                        Uploading and indexing your PDF…
                    </div>
                )}

                {/* Error */}
                {error && (
                    <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {/* Suggested Questions */}
                {messages.length === 0 && hasReadyDocuments && (
                    <div className="mb-5 grid gap-2 sm:grid-cols-2">
                        {[
                            'Summarize the key points in my documents',
                            'What deadlines or dates should I know about?',
                        ].map((suggestion) => (
                            <button
                                key={suggestion}
                                onClick={() => onQuestionChange(suggestion)}
                                className="rounded-xl border border-line bg-white p-3 text-left text-sm text-muted transition hover:border-brand hover:text-ink"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}

                {/* Messages */}
                <div className="flex-1 space-y-5">
                    {messages.map((message, index) => (
                        <div
                            key={`${message.role}-${index}`}
                            className={`flex ${message.role === 'user'
                                    ? 'justify-end'
                                    : 'justify-start'
                                }`}
                        >
                            <div
                                className={`max-w-[92%] rounded-2xl px-4 py-3 ${message.role === 'user'
                                        ? 'bg-brand text-white'
                                        : 'border border-line bg-white'
                                    }`}
                            >
                                <p className="whitespace-pre-wrap text-sm leading-7">
                                    {message.content}
                                </p>

                                {/* Sources */}
                                {message.sources &&
                                    message.sources.length > 0 && (
                                        <div className="mt-4 border-t border-line pt-3">
                                            <p className="mb-2 text-xs font-semibold text-muted">
                                                SOURCES
                                            </p>

                                            <div className="space-y-2">
                                                {message.sources.map((source) => (
                                                    <div
                                                        key={source.id}
                                                        className="rounded-lg bg-canvas p-3"
                                                    >
                                                        <p className="text-xs font-medium text-brand">
                                                            [{source.sourceNumber}] {source.documentName} · Page {source.pageNumber}
                                                        </p>

                                                        <p className="mt-1 text-xs leading-5 text-muted">
                                                            {source.excerpt}
                                                            {source.excerpt.length >= 280 ? '…' : ''}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                            </div>
                        </div>
                    ))}

                    {/* Thinking Indicator */}
                    {busy && (
                        <div className="flex items-center gap-2 text-sm text-muted">
                            <LoaderCircle className="animate-spin" size={16} />
                            Searching your documents…
                        </div>
                    )}

                    <div ref={bottomRef} />
                </div>

                {/* Message Input */}
                <form
                    onSubmit={onSubmit}
                    className="sticky bottom-0 mt-6 rounded-2xl border border-line bg-white p-2 shadow-soft"
                >
                    <div className="flex items-end gap-2">
                        <textarea
                            value={question}
                            onChange={(event) =>
                                onQuestionChange(event.target.value)
                            }
                            onKeyDown={(event) => {
                                if (
                                    event.key === 'Enter' &&
                                    !event.shiftKey
                                ) {
                                    event.preventDefault();
                                    event.currentTarget.form?.requestSubmit();
                                }
                            }}
                            rows={2}
                            placeholder="Ask anything about your documents…"
                            className="max-h-36 min-h-[54px] flex-1 resize-y bg-transparent px-3 py-3 text-sm outline-none"
                        />

                        <button
                            type="submit"
                            disabled={busy || !question.trim()}
                            className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white disabled:opacity-40"
                        >
                            <Send size={17} />
                        </button>
                    </div>

                    <div className="flex items-center justify-between px-3 pb-1 text-[11px] text-muted">
                        <span>
                            Answers are based only on your uploaded PDFs.
                        </span>
                        <span>Enter to send</span>
                    </div>
                </form>
            </section>
        </main>
    );
}
