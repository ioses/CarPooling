'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';

// Icons as simple SVG components
const HomeIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const CarIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8m-8 5h8m-4-9a9 9 0 110 18 9 9 0 010-18z" />
    </svg>
);

const RouteIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
);

const ChartIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const LeafIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12.5c0-4.5 4.5-8 9-8s5 3.5 5 8c0 3-2 5.5-5 7.5-3-2-9-4.5-9-7.5z" />
    </svg>
);

const UserIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const CloseIcon = () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const LogoutIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

export default function Sidebar() {
    const pathname = usePathname();
    const { t, user, signOut, sidebarOpen, setSidebarOpen } = useApp();

    const handleClose = () => setSidebarOpen(false);

    const handleSignOut = async () => {
        console.log('Logout button clicked');
        handleClose();
        try {
            await signOut();
        } catch (error) {
            console.error('Error during sign out:', error);
            window.location.href = '/auth/login';
        }
    };

    const isDriver = user?.role === 'driver' || user?.role === 'mixed';
    const isPassenger = user?.role === 'passenger' || user?.role === 'mixed';
    const isSustainability = user?.role === 'sustainability';
    const isAdmin = user?.role === 'admin';

    const navItems = [
        { href: '/', label: t.nav.home, icon: HomeIcon, show: true },
        { href: '/search', label: t.nav.search, icon: SearchIcon, show: isPassenger || user?.role === 'mixed' },
        { href: '/trips', label: t.nav.myTrips, icon: CarIcon, show: true },
        { href: '/routes', label: t.nav.myRoutes, icon: RouteIcon, show: isDriver },
        { href: '/dashboard', label: t.nav.dashboard, icon: ChartIcon, show: true },
        { href: '/sustainability', label: t.nav.sustainability, icon: LeafIcon, show: isSustainability || isAdmin },
        { href: '/profile', label: t.nav.profile, icon: UserIcon, show: true },
    ];

    return (
        <>
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={handleClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed top-0 left-0 h-full w-64 z-50
          bg-[var(--sidebar-background)] border-r border-[var(--border-color)]
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-color)]">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center">
                            <span className="text-white font-bold text-sm">Z</span>
                        </div>
                        <span className="font-semibold text-lg text-[var(--foreground)]">Carpooling</span>
                    </Link>
                    <button
                        onClick={handleClose}
                        className="lg:hidden p-1 rounded-lg hover:bg-[var(--color-gray-100)]"
                        aria-label="Close menu"
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-1">
                    {navItems.filter(item => item.show).map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={handleClose}
                                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg
                  transition-colors duration-200
                  ${isActive
                                        ? 'bg-[var(--color-primary-100)] text-[var(--color-primary-700)] font-medium'
                                        : 'text-[var(--color-gray-600)] hover:bg-[var(--color-gray-100)] hover:text-[var(--foreground)]'
                                    }
                `}
                            >
                                <Icon />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User info at bottom */}
                {user && (
                    <div className="absolute bottom-0 left-0 right-0 border-t border-[var(--border-color)] bg-[var(--sidebar-background)]">
                        <div className="p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[var(--color-primary-100)] flex items-center justify-center">
                                <span className="text-[var(--color-primary-700)] font-medium">
                                    {user.fullName.charAt(0)}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[var(--foreground)] truncate">
                                    {user.fullName}
                                </p>
                                <p className="text-xs text-[var(--color-gray-500)] capitalize">
                                    {t.roles[user.role]}
                                </p>
                            </div>
                        </div>
                        <div className="px-4 pb-4">
                            <button
                                onClick={handleSignOut}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors duration-200"
                            >
                                <LogoutIcon />
                                <span>{t.nav.logout}</span>
                            </button>
                        </div>
                    </div>
                )}
            </aside>
        </>
    );
}
