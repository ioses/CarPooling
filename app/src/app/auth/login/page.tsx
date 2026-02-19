'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Card, Button, Input } from '@/components/ui';

// Icons
const MailIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

const LockIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);

export default function LoginPage() {
    const { t, signIn, language } = useApp();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await signIn(email, password);
            router.push('/');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Error al iniciar sesión';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--color-primary-50)] to-[var(--color-gray-100)] p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-2xl">Z</span>
                    </div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">Zabala Carpooling</h1>
                    <p className="text-[var(--color-gray-500)] mt-1">
                        {language === 'es' ? 'Movilidad sostenible para todos' : 'Sustainable mobility for all'}
                    </p>
                </div>

                <Card>
                    <h2 className="text-xl font-semibold text-[var(--foreground)] mb-6 text-center">
                        {t.auth.loginTitle}
                    </h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label={t.auth.email}
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu.email@zabala.es"
                            leftIcon={<MailIcon />}
                            required
                        />

                        <Input
                            label={t.auth.password}
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            leftIcon={<LockIcon />}
                            required
                        />

                        <div className="flex items-center justify-end">
                            <Link
                                href="/auth/reset-password"
                                className="text-sm text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)]"
                            >
                                {t.auth.forgotPassword}
                            </Link>
                        </div>

                        <Button type="submit" className="w-full" isLoading={loading}>
                            {t.nav.login}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-[var(--color-gray-500)]">
                            {t.auth.noAccount}{' '}
                            <Link
                                href="/auth/register"
                                className="text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)] font-medium"
                            >
                                {t.nav.register}
                            </Link>
                        </p>
                    </div>
                </Card>

                {/* Footer */}
                <p className="text-center text-sm text-[var(--color-gray-400)] mt-6">
                    © {new Date().getFullYear()} Zabala Innovation Consulting
                </p>
            </div>
        </div>
    );
}
