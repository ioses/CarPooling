'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Button, Input, Badge } from '@/components/ui';
import { userService, sedeService } from '@/lib/database';
import { Sede, UserRole } from '@/types';

// Icons
const SaveIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const UserIcon = () => (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const GlobeIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
);

const ShieldIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);

const LocationIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    </svg>
);

export default function ProfilePage() {
    const { t, user, setUser, language, setLanguage } = useApp();
    const [loading, setLoading] = useState(false);
    const [sedes, setSedes] = useState<Sede[]>([]);

    useEffect(() => {
        const fetchSedes = async () => {
            try {
                const data = await sedeService.getAll();
                setSedes(data);
            } catch (err) {
                console.error('Error fetching sedes:', err);
            }
        };
        fetchSedes();
    }, []);

    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        role: user?.role || 'passenger',
        language: user?.language || 'es',
        locationVisibility: user?.locationVisibility || 'approximate',
        sedeId: user?.sedeId || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (user) {
                const updatedProfile = await userService.updateProfile(user.id, {
                    fullName: formData.fullName,
                    role: formData.role as UserRole,
                    language: formData.language as 'es' | 'en',
                    locationVisibility: formData.locationVisibility as 'exact' | 'approximate',
                    sedeId: formData.sedeId,
                });

                setUser(updatedProfile);
                setLanguage(updatedProfile.language);
                alert(t.profile.updateSuccess);
            }
        } catch (error: any) {
            console.error('Error updating profile:', error);
            const msg = error.message || (user?.language === 'es' ? 'Error al actualizar el perfil' : 'Error updating profile');
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center text-white text-3xl font-bold">
                    {user?.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <h1 className="text-2xl font-bold text-[var(--foreground)]">{t.profile.title}</h1>
                <div className="flex items-center justify-center gap-2 mt-2">
                    <Badge variant="primary">{t.roles[user?.role || 'passenger']}</Badge>
                    <Badge variant="default">{user?.email}</Badge>
                </div>
            </div>

            {/* Personal Info */}
            <Card>
                <CardHeader title={t.profile.personalInfo} />
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label={user?.language === 'es' ? 'Nombre completo' : 'Full name'}
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        leftIcon={<UserIcon />}
                        required
                    />

                    <Input
                        label={t.auth.email}
                        type="email"
                        value={formData.email}
                        disabled
                        helperText={user?.language === 'es' ? 'El email no se puede cambiar' : 'Email cannot be changed'}
                    />

                    <div>
                        <label className="block text-sm font-medium text-[var(--color-gray-700)] mb-2">
                            {t.profile.sede}
                        </label>
                        <select
                            value={formData.sedeId}
                            onChange={(e) => setFormData({ ...formData, sedeId: e.target.value })}
                            className="
                w-full px-4 py-2.5 rounded-lg
                border border-[var(--border-color)]
                bg-[var(--card-background)]
                text-[var(--foreground)]
                focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)] focus:border-transparent
                transition-all duration-200
              "
                        >
                            <option value="">{user?.language === 'es' ? 'Seleccionar sede' : 'Select location'}</option>
                            {sedes.map(sede => (
                                <option key={sede.id} value={sede.id}>{sede.name}</option>
                            ))}
                        </select>
                    </div>

                    <Button type="submit" isLoading={loading} leftIcon={<SaveIcon />} className="w-full">
                        {t.common.save}
                    </Button>
                </form>
            </Card>

            {/* Preferences */}
            <Card>
                <CardHeader title={t.profile.preferences} />
                <div className="space-y-4">
                    {/* Language */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-gray-700)] mb-2">
                            <GlobeIcon />
                            {t.profile.language}
                        </label>
                        <div className="flex gap-2">
                            {(['es', 'en'] as const).map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => {
                                        setFormData({ ...formData, language: lang });
                                        setLanguage(lang);
                                    }}
                                    className={`
                    flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-all
                    ${formData.language === lang
                                            ? 'bg-[var(--color-primary-500)] text-white'
                                            : 'bg-[var(--color-gray-100)] text-[var(--color-gray-600)] hover:bg-[var(--color-gray-200)]'
                                        }
                  `}
                                >
                                    {lang === 'es' ? '🇪🇸 Español' : '🇬🇧 English'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Role */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-gray-700)] mb-2">
                            <UserIcon />
                            {t.profile.role}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {(['passenger', 'driver', 'mixed'] as const).map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    className={`
                                        px-4 py-3 rounded-lg text-sm font-medium transition-all
                                        ${formData.role === role
                                            ? 'bg-[var(--color-primary-500)] text-white shadow-sm'
                                            : 'bg-[var(--color-gray-100)] text-[var(--color-gray-600)] hover:bg-[var(--color-gray-200)]'
                                        }
                                    `}
                                >
                                    {t.roles[role]}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Location Visibility */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-gray-700)] mb-2">
                            <LocationIcon />
                            {t.profile.locationVisibility}
                        </label>
                        <div className="flex gap-2">
                            {(['exact', 'approximate'] as const).map((visibility) => (
                                <button
                                    key={visibility}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, locationVisibility: visibility })}
                                    className={`
                    flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-all
                    ${formData.locationVisibility === visibility
                                            ? 'bg-[var(--color-primary-500)] text-white shadow-sm'
                                            : 'bg-[var(--color-gray-100)] text-[var(--color-gray-600)] hover:bg-[var(--color-gray-200)]'
                                        }
                  `}
                                >
                                    {t.profile[visibility]}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-[var(--color-gray-500)] mt-2">
                            {user?.language === 'es'
                                ? 'Controla cómo ven otros usuarios tu ubicación en las búsquedas'
                                : 'Control how other users see your location in searches'
                            }
                        </p>
                    </div>
                </div>
            </Card>

            {/* Privacy & Legal */}
            <Card>
                <CardHeader title={user?.language === 'es' ? 'Privacidad y legal' : 'Privacy & Legal'} />
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-[var(--color-gray-50)] rounded-lg">
                        <div className="flex items-center gap-3">
                            <ShieldIcon />
                            <div>
                                <p className="font-medium text-[var(--foreground)]">
                                    {user?.language === 'es' ? 'Consentimiento RGPD' : 'GDPR Consent'}
                                </p>
                                <p className="text-xs text-[var(--color-gray-500)]">
                                    {user?.language === 'es' ? 'Aceptado el' : 'Accepted on'} {user?.gdprConsentDate?.toLocaleDateString(user.language)}
                                </p>
                            </div>
                        </div>
                        <Badge variant="success" size="sm">✓ {user?.language === 'es' ? 'Aceptado' : 'Accepted'}</Badge>
                    </div>

                    <button className="w-full text-left p-3 rounded-lg hover:bg-[var(--color-gray-50)] transition-colors">
                        <p className="font-medium text-[var(--color-primary-600)]">
                            {user?.language === 'es' ? 'Ver política de privacidad' : 'View privacy policy'}
                        </p>
                    </button>

                    <button className="w-full text-left p-3 rounded-lg hover:bg-[var(--color-gray-50)] transition-colors">
                        <p className="font-medium text-[var(--color-primary-600)]">
                            {user?.language === 'es' ? 'Ver términos de uso' : 'View terms of use'}
                        </p>
                    </button>
                </div>
            </Card>
        </div>
    );
}
