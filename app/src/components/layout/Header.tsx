'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import Badge from '@/components/ui/Badge';

const MenuIcon = () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

const BellIcon = () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

const GlobeIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
);

export default function Header() {
    const { t, language, setLanguage, unreadNotifications, user, sidebarOpen, setSidebarOpen } = useApp();

    const toggleLanguage = () => {
        setLanguage(language === 'es' ? 'en' : 'es');
    };

    const handleMenuClick = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <header className="h-16 bg-[var(--card-background)] border-b border-[var(--border-color)] px-4 flex items-center justify-between sticky top-0 z-30">
            {/* Left side */}
            <div className="flex items-center gap-4">
                <button
                    onClick={handleMenuClick}
                    className="lg:hidden p-2 rounded-lg hover:bg-[var(--color-gray-100)] transition-colors"
                    aria-label="Open menu"
                >
                    <MenuIcon />
                </button>

                {user && (
                    <div className="hidden sm:block">
                        <h1 className="text-lg font-semibold text-[var(--foreground)]">
                            {t.dashboard.welcome}, {user.fullName.split(' ')[0]}!
                        </h1>
                    </div>
                )}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
                {/* Language toggle */}
                <button
                    onClick={toggleLanguage}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[var(--color-gray-100)] transition-colors"
                    title={language === 'es' ? 'Switch to English' : 'Cambiar a Español'}
                >
                    <GlobeIcon />
                    <span className="text-sm font-medium uppercase">{language}</span>
                </button>

                {/* Notifications */}
                <button
                    className="relative p-2 rounded-lg hover:bg-[var(--color-gray-100)] transition-colors"
                    aria-label={t.notifications.title}
                >
                    <BellIcon />
                    {unreadNotifications > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-[var(--color-danger-500)] text-white text-xs rounded-full flex items-center justify-center">
                            {unreadNotifications}
                        </span>
                    )}
                </button>

                {/* User avatar */}
                {user && (
                    <div className="flex items-center gap-2 pl-2 border-l border-[var(--border-color)]">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                                {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </span>
                        </div>
                        <div className="hidden md:block">
                            <Badge variant="primary" size="sm">
                                {t.roles[user.role]}
                            </Badge>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
