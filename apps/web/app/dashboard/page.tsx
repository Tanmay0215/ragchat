"use client";
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/lib/auth-client';

// Import Broken Down Subcomponents
import Sidebar from '@/components/dashboard/Sidebar';
import InboxTab from '@/components/dashboard/InboxTab';
import OrganizationTab from '@/components/dashboard/OrganizationTab';
import AnalyticsTab from '@/components/dashboard/AnalyticsTab';
import SettingsTab from '@/components/dashboard/SettingsTab';
import KnowledgeBaseTab from '@/components/dashboard/KnowledgeBaseTab';
import TicketsTab from '@/components/dashboard/TicketsTab';
import BookingsTab from '@/components/dashboard/BookingsTab';
import { useInboxStore } from '@/components/dashboard/inboxStore';
import Script from 'next/script';

export default function Dashboard() {
    const router = useRouter();
    
    // Auth Session
    const { data: session, isPending: authPending } = useSession();

    // Pull store states and actions
    const {
        chatbot,
        hasBot,
        loading,
        activeTab,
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

    // Redirect to onboarding if no chatbot is configured
    useEffect(() => {
        if (hasBot === false) {
            router.push('/onboarding');
        }
    }, [hasBot, router]);

    // Initial Loading Skeleton Screen (rendered while fetching or redirecting)
    if (loading || authPending || hasBot === null || hasBot === false) {
        return (
            <div className="flex h-screen bg-background">
                <div className="w-64 border-r p-6 space-y-4 shrink-0 bg-card">
                    <Skeleton className="h-8 w-3/4" />
                    <div className="space-y-2 pt-8">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
                <div className="flex-1 p-12 space-y-6">
                    <Skeleton className="h-12 w-1/3" />
                    <Skeleton className="h-[400px] w-full animate-pulse" />
                </div>
            </div>
        );
    }

    // ACTIVE COCKPIT WORKSPACE
    return (
        <div className="flex h-screen bg-background overflow-hidden select-none">
            {/* Sidebar Navigation */}
            <Sidebar />

            {/* Main Tabs Workspace Viewport */}
            <main className="flex-1 overflow-hidden h-screen min-w-0 flex flex-col relative z-0">
                {activeTab === 'inbox' && (
                    <InboxTab />
                )}

                {activeTab === 'organization' && (
                    <OrganizationTab />
                )}

                {activeTab === 'analytics' && (
                    <AnalyticsTab />
                )}

                {activeTab === 'settings' && (
                    <SettingsTab />
                )}

                {activeTab === 'knowledge' && (
                    <KnowledgeBaseTab />
                )}

                {activeTab === 'tickets' && (
                    <TicketsTab />
                )}

                {activeTab === 'bookings' && (
                    <BookingsTab />
                )}
            </main>

            {/* Injected Widget Playground */}
            {hasBot && chatbot?.id && (
                <>
                    <Script id="ragchat-config" strategy="afterInteractive">
                        {`
                            window.ragchatConfig = {
                                chatbotId: "${chatbot.id}",
                                apiHost: "${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}"
                            };
                        `}
                    </Script>
                    <Script 
                        src={`${process.env.NEXT_PUBLIC_WIDGET_URL || 'http://localhost:5173'}/widget.js`}
                        strategy="lazyOnload"
                    />
                </>
            )}
        </div>
    );
}
