'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Language } from '@/types';
import { getTranslations, detectBrowserLanguage, translations } from '@/i18n/translations';
import { supabase, authAdapter } from '@/lib/supabase';
import { userService } from '@/lib/database';

interface AppContextType {
    // User state
    user: User | null;
    setUser: (user: User | null) => void;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Auth actions
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, fullName: string) => Promise<void>;
    signOut: () => Promise<void>;

    // Language
    language: Language;
    setLanguage: (lang: Language) => void;
    t: any; // Using any temporarily to avoid strict literal type mismatch from 'as const'

    // UI state
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;

    // Notifications
    unreadNotifications: number;
    setUnreadNotifications: (count: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [language, setLanguage] = useState<Language>('es');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState(0);

    // Initialize auth state
    useEffect(() => {
        // Check initial session
        const initAuth = async () => {
            console.log('AppContext: initAuth starting');

            // Safety timeout: don't hang for more than 5 seconds
            const timeout = setTimeout(() => {
                if (isLoading) {
                    console.warn('AppContext: initAuth timed out, forcing isLoading to false');
                    setIsLoading(false);
                }
            }, 5000);

            try {
                console.log('AppContext: fetching session...');
                const { data: { session } } = await supabase.auth.getSession();
                console.log('AppContext: initAuth session found?', !!session?.user);

                if (session?.user) {
                    console.log('AppContext: fetching profile for', session.user.id);
                    const profile = await userService.getProfile(session.user.id);
                    console.log('AppContext: initAuth profile found?', !!profile);
                    if (profile) {
                        setUser(profile);
                        setLanguage(profile.language);
                    }
                }
            } catch (error) {
                console.error('Error initializing auth:', error);
            } finally {
                clearTimeout(timeout);
                console.log('AppContext: initAuth finishing');
                setIsLoading(false);
            }
        };

        initAuth();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                console.log('AppContext: onAuthStateChange', event, session?.user?.id);
                if (event === 'SIGNED_IN' && session?.user) {
                    const profile = await userService.getProfile(session.user.id);
                    console.log('AppContext: onAuthStateChange profile', profile?.id);
                    if (profile) {
                        setUser(profile);
                        setLanguage(profile.language);
                    }
                } else if (event === 'SIGNED_OUT') {
                    setUser(null);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    // Detect browser language on mount (for non-authenticated users)
    useEffect(() => {
        if (!user) {
            const browserLang = detectBrowserLanguage();
            setLanguage(browserLang);
        }
    }, [user]);

    const signIn = async (email: string, password: string) => {
        const { user: authUser } = await authAdapter.signIn(email, password);
        if (authUser) {
            const profile = await userService.getProfile(authUser.id);
            if (profile) {
                setUser(profile);
                setLanguage(profile.language);
            }
        }
    };

    const signUp = async (email: string, password: string, fullName: string) => {
        const { user: authUser } = await authAdapter.signUp(email, password, fullName);
        if (authUser) {
            // Create user profile in database
            const profile = await userService.createProfile({
                id: authUser.id,
                email: authUser.email!,
                fullName,
                role: 'passenger',
                language: 'es',
                locationVisibility: 'approximate',
            });
            setUser(profile);
        }
    };

    const signOut = async () => {
        // Fire the network call but don't await it if it's lagging the UI
        authAdapter.signOut().catch(error => console.error('Silent auth error:', error));

        // Clear local state immediately
        setUser(null);

        // Forced redirect to login
        window.location.href = '/auth/login';
    };

    const t = getTranslations(language);
    const isAuthenticated = user !== null;

    return (
        <AppContext.Provider
            value={{
                user,
                setUser,
                isAuthenticated,
                isLoading,
                signIn,
                signUp,
                signOut,
                language,
                setLanguage,
                t,
                sidebarOpen,
                setSidebarOpen,
                unreadNotifications,
                setUnreadNotifications,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
