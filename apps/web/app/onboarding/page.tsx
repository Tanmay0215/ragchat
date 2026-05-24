"use client";
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { useInboxStore } from '@/components/dashboard/inboxStore';
import SetupScreen from '@/components/dashboard/SetupScreen';

export default function OnboardingPage() {
    const router = useRouter();
    
    // Auth Session
    const { data: session, isPending: authPending } = useSession();

    // Pull store states and actions
    const {
        hasBot,
        loading,
        fetchChatbot,
        setSession
    } = useInboxStore();

    // Redirect to login if unauthenticated
    useEffect(() => {
        if (!authPending && !session) {
            router.push('/login');
        }
    }, [session, authPending, router]);

    // Set session and load chatbot on auth resolution
    useEffect(() => {
        if (session) {
            setSession(session);
            fetchChatbot();
        }
    }, [session, fetchChatbot, setSession]);

    // Redirect out to dashboard if chatbot is already configured
    useEffect(() => {
        if (hasBot === true) {
            router.push('/dashboard');
        }
    }, [hasBot, router]);

    // Loading State (rendered while checking session or redirecting out)
    if (loading || authPending || hasBot === null || hasBot === true) {
        return (
            <div className="flex h-screen bg-[#F4F7F8] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="animate-spin text-[#2A8E9E] h-8 w-8" strokeWidth={2.5} />
                    <p className="text-xs text-slate-500 font-semibold tracking-widest uppercase">Securing Session...</p>
                </div>
            </div>
        );
    }

    return (
        <SetupScreen />
    );
}
