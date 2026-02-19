'use client';

import React from 'react';
import { usePathname, redirect } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

// Loading spinner component
function LoadingSpinner() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--color-primary-50)] to-[var(--color-gray-100)]">
            <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-white font-bold text-2xl">Z</span>
                </div>
                <p className="text-[var(--color-gray-500)]">Cargando...</p>
            </div>
        </div>
    );
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const { sidebarOpen, isLoading, isAuthenticated } = useApp();
    const pathname = usePathname();

    // Auth pages don't need the main layout
    const isAuthPage = pathname?.startsWith('/auth');

    // Show loading while checking auth
    if (isLoading) {
        console.log('ClientLayout: Loading...');
        return <LoadingSpinner />;
    }

    console.log('ClientLayout: State', { pathname, isAuthenticated, isAuthPage });

    // Auth pages render without sidebar/header
    if (isAuthPage) {
        return <>{children}</>;
    }

    // If not authenticated and not on auth page, show login prompt
    if (!isAuthenticated && !isAuthPage) {
        console.log('ClientLayout: Not authenticated, redirecting to login');
        redirect('/auth/login');
    }

    return (
        <div className="flex h-screen overflow-hidden bg-[var(--background)]">
            {/* Sidebar */}
            <Sidebar />

            {/* Main content */}
            <div className={`
        flex-1 flex flex-col overflow-hidden
        transition-all duration-300
        ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}
      `}>
                {/* Header */}
                <Header />

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
