// Supabase client for browser-side operations
// Using Identity Adapter pattern for future migration to Entra ID

import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Create a singleton client for browser
export function createClient() {
    return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

// Export a default instance
export const supabase = createClient();

// =============================================
// Identity Adapter Interface
// Abstraction layer for future Entra ID migration
// =============================================

export interface AuthUser {
    id: string;
    email: string;
    fullName?: string;
    role?: string;
}

export interface AuthSession {
    user: AuthUser | null;
    accessToken?: string;
}

// Auth adapter methods
export const authAdapter = {
    async signIn(email: string, password: string) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
        return data;
    },

    async signUp(email: string, password: string, fullName: string) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });
        if (error) throw error;
        return data;
    },

    async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    },

    async getSession(): Promise<AuthSession> {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return { user: null };

        return {
            user: {
                id: session.user.id,
                email: session.user.email!,
                fullName: session.user.user_metadata?.full_name,
            },
            accessToken: session.access_token,
        };
    },

    async resetPassword(email: string) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        if (error) throw error;
    },

    onAuthStateChange(callback: (session: AuthSession) => void) {
        return supabase.auth.onAuthStateChange((_event, session) => {
            callback({
                user: session?.user ? {
                    id: session.user.id,
                    email: session.user.email!,
                    fullName: session.user.user_metadata?.full_name,
                } : null,
                accessToken: session?.access_token,
            });
        });
    },
};
