'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Brand from '@/components/Brand';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
    const { signUp } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError('');

        try {
            await signUp(email, password);
            router.replace('/chat');
        } catch (submitError: unknown) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : 'Unable to create your account.',
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="grid min-h-screen place-items-center px-5 py-12">
            <div className="w-full max-w-md">
                <div className="mb-9 flex justify-center">
                    <Brand />
                </div>

                <div className="rounded-3xl border border-line bg-white p-8 shadow-soft">
                    <h1 className="text-2xl font-semibold">Create your account</h1>
                    <p className="mt-2 text-sm text-muted">
                        A private space for your documents.
                    </p>

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <label className="block text-sm font-medium">
                            Email
                            <input
                                required
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand"
                                placeholder="you@example.com"
                            />
                        </label>

                        <label className="block text-sm font-medium">
                            Password
                            <input
                                required
                                minLength={8}
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand"
                                placeholder="At least 8 characters"
                            />
                        </label>

                        {error && <p className="text-sm text-red-600">{error}</p>}

                        <button
                            disabled={busy}
                            className="w-full rounded-xl bg-brand py-3 font-medium text-white disabled:opacity-60"
                        >
                            {busy ? 'Creating account…' : 'Create account'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-muted">
                        Already registered?{' '}
                        <Link className="font-medium text-brand" href="/login">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    );
}
