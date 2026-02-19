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

const UserIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const CheckIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

export default function RegisterPage() {
    const { t, signUp, language } = useApp();
    const router = useRouter();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [gdprConsent, setGdprConsent] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validations
        if (password !== confirmPassword) {
            setError(language === 'es' ? 'Las contraseñas no coinciden' : 'Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError(language === 'es' ? 'La contraseña debe tener al menos 6 caracteres' : 'Password must be at least 6 characters');
            return;
        }

        if (!gdprConsent) {
            setError(language === 'es' ? 'Debes aceptar la política de privacidad' : 'You must accept the privacy policy');
            return;
        }

        setLoading(true);

        try {
            await signUp(email, password, fullName);
            setSuccess(true);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Error al registrarse';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--color-primary-50)] to-[var(--color-gray-100)] p-4">
                <Card className="max-w-md text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckIcon />
                    </div>
                    <h2 className="text-xl font-semibold text-[var(--foreground)] mb-2">
                        {t.auth.registerSuccess}
                    </h2>
                    <p className="text-[var(--color-gray-500)] mb-6">
                        {language === 'es'
                            ? 'Te hemos enviado un email de confirmación. Revisa tu bandeja de entrada.'
                            : 'We have sent you a confirmation email. Check your inbox.'}
                    </p>
                    <Link href="/auth/login">
                        <Button className="w-full">
                            {t.nav.login}
                        </Button>
                    </Link>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--color-primary-50)] to-[var(--color-gray-100)] p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-2xl">Z</span>
                    </div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">Zabala Carpooling</h1>
                </div>

                <Card>
                    <h2 className="text-xl font-semibold text-[var(--foreground)] mb-6 text-center">
                        {t.auth.registerTitle}
                    </h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label={language === 'es' ? 'Nombre completo' : 'Full name'}
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder={language === 'es' ? 'Tu nombre' : 'Your name'}
                            leftIcon={<UserIcon />}
                            required
                        />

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
                            helperText={language === 'es' ? 'Mínimo 6 caracteres' : 'Minimum 6 characters'}
                            required
                        />

                        <Input
                            label={t.auth.confirmPassword}
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            leftIcon={<LockIcon />}
                            required
                        />

                        {/* GDPR Consent */}
                        <div className="flex items-start gap-3">
                            <input
                                type="checkbox"
                                id="gdpr"
                                checked={gdprConsent}
                                onChange={(e) => setGdprConsent(e.target.checked)}
                                className="mt-1 w-4 h-4 rounded border-[var(--border-color)] text-[var(--color-primary-500)] focus:ring-[var(--color-primary-500)]"
                            />
                            <label htmlFor="gdpr" className="text-sm text-[var(--color-gray-600)]">
                                {t.auth.gdprConsent}
                            </label>
                        </div>

                        <Button type="submit" className="w-full" isLoading={loading}>
                            {t.nav.register}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-[var(--color-gray-500)]">
                            {t.auth.hasAccount}{' '}
                            <Link
                                href="/auth/login"
                                className="text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)] font-medium"
                            >
                                {t.nav.login}
                            </Link>
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}
