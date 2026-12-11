'use client';

import {
    FileText,
    Plus,
    RefreshCw,
    Trash2,
    LogOut,
} from 'lucide-react';

import Brand from '@/components/Brand';
import type { DocumentItem } from '@/types';
import type { ChangeEvent, RefObject } from 'react';

interface DocumentSidebarProps {
    documents: DocumentItem[];
    userEmail?: string;
    fileInputRef: RefObject<HTMLInputElement | null>;
    onUploadClick: (replaceId?: string) => void;
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onDelete: (documentId: string) => void;
    onLogout: () => void;
}

export default function DocumentsSidebar({
    documents,
    userEmail,
    fileInputRef,
    onUploadClick,
    onFileChange,
    onDelete,
    onLogout,
}: DocumentSidebarProps) {
    return (
        <aside className="hidden w-80 shrink-0 flex-col border-r border-line bg-white lg:flex">

            {/* Brand */}
            <div className="border-b border-line p-6">
                <Brand />
                <p className="mt-2 text-xs text-muted">
                    Your private document workspace
                </p>
            </div>

            {/* Document Header */}
            <div className="flex items-center justify-between px-5 pb-3 pt-6">
                <h2 className="text-sm font-semibold">
                    Your documents{' '}
                    <span className="ml-1 text-muted">
                        ({documents.length})
                    </span>
                </h2>

                <button
                    onClick={() => onUploadClick()}
                    className="rounded-lg bg-soft p-2 text-brand"
                    title="Upload PDF"
                >
                    <Plus size={17} />
                </button>
            </div>

            {/* Hidden File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={onFileChange}
            />

            {/* Document List */}
            <div className="flex-1 space-y-2 overflow-y-auto px-4">

                {documents.length === 0 && (
                    <div className="rounded-xl border border-dashed border-line p-5 text-center text-xs leading-5 text-muted">
                        Your uploaded PDFs will appear here.
                    </div>
                )}

                {documents.map((document) => (
                    <div
                        key={document.id}
                        className="group flex items-start gap-3 rounded-xl px-3 py-3 hover:bg-canvas"
                    >
                        <FileText
                            className="mt-0.5 shrink-0 text-brand"
                            size={17}
                        />

                        <div className="min-w-0 flex-1">
                            <p
                                className="truncate text-sm font-medium"
                                title={document.name}
                            >
                                {document.name}
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                {document.status === 'ready'
                                    ? `${document._count.chunks} passages indexed`
                                    : document.status === 'processing'
                                        ? 'Processing…'
                                        : 'Could not process'}
                            </p>

                            {document.status === 'failed' &&
                                document.errorMessage && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {document.errorMessage}
                                    </p>
                                )}
                        </div>

                        {/* Replace Document */}
                        <button
                            onClick={() => onUploadClick(document.id)}
                            className="text-muted opacity-0 transition group-hover:opacity-100 hover:text-brand"
                            title="Replace with a newer PDF"
                        >
                            <RefreshCw size={15} />
                        </button>

                        {/* Delete Document */}
                        <button
                            onClick={() => onDelete(document.id)}
                            className="text-muted opacity-0 transition group-hover:opacity-100 hover:text-red-600"
                            title="Delete document"
                        >
                            <Trash2 size={15} />
                        </button>
                    </div>
                ))}
            </div>

            {/* User Profile */}
            <div className="border-t border-line p-4">
                <div className="flex items-center gap-3">

                    <div className="grid h-9 w-9 place-items-center rounded-full bg-soft text-sm font-semibold text-brand">
                        {userEmail?.[0]?.toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium">
                            {userEmail}
                        </p>
                        <p className="text-xs text-muted">
                            Personal workspace
                        </p>
                    </div>

                    <button
                        onClick={onLogout}
                        title="Sign out"
                        className="text-muted hover:text-ink"
                    >
                        <LogOut size={17} />
                    </button>

                </div>
            </div>
        </aside>
    );
}