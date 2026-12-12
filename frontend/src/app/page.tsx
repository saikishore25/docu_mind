
'use client';

import { useRouter } from 'next/navigation';
import {
    ArrowRight,
    FileText,
    LockKeyhole,
    Sparkles,
} from 'lucide-react';
import Brand from '@/components/Brand';

export default function HomePage() {
    const router = useRouter();

    return (
        <main className="min-h-screen">
            <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
                <Brand />

                <span className="text-xs text-muted">
                    Private document intelligence
                </span>
            </header>

            <section className="mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-20 md:grid-cols-2 md:items-center">
                <div>
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs text-brand">
                        <Sparkles size={14} />
                        Answers grounded in your files
                    </div>

                    <h1 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-tight md:text-6xl">
                        Your documents.
                        <br />
                        <span className="text-brand">Clear answers.</span>
                    </h1>

                    <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
                        Ask questions across your PDFs and see exactly where every answer
                        came from. Your documents stay yours.
                    </p>

                    <button
                        onClick={() => router.push('/register')}
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-medium text-white shadow-soft"
                    >
                        Get started <ArrowRight size={17} />
                    </button>

                    <p className="mt-4 text-sm text-muted">
                        Already have an account?{' '}
                        <button
                            onClick={() => router.push('/login')}
                            className="font-medium text-brand hover:underline"
                        >
                            Sign in
                        </button>
                    </p>
                </div>

                <div className="rounded-3xl border border-line bg-white p-6 shadow-soft">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl bg-soft p-3 text-brand">
                            <FileText />
                        </div>

                        <div>
                            <p className="font-medium">
                                Employee handbook.pdf
                            </p>
                            <p className="text-xs text-muted">
                                12 pages · Ready to search
                            </p>
                        </div>

                        <span className="ml-auto rounded-full bg-soft px-2.5 py-1 text-xs text-brand">
                            Indexed
                        </span>
                    </div>

                    <div className="rounded-2xl bg-canvas p-4">
                        <p className="text-sm text-muted">You asked</p>
                        <p className="mt-1 font-medium">
                            How many vacation days do employees receive?
                        </p>
                    </div>

                    <div className="mt-4 rounded-2xl border border-line p-4">
                        <p className="text-sm leading-6">
                            Full-time employees receive 18 paid vacation days per calendar
                            year. Unused days may be carried over subject to the policy limit.
                        </p>

                        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-xs text-brand">
                            <LockKeyhole size={13} />
                            Source: Employee handbook · Page 8
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
