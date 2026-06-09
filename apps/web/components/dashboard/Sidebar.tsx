"use client";
import { 
    ChevronLeft, Inbox, Users, 
    BarChart3, Settings, LogOut, Bot, Database, Trello, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInboxStore } from './inboxStore';

import { useRouter } from 'next/navigation';

export default function Sidebar() {
    const router = useRouter();
    const {
        chatbot,
        sidebarOpen,
        setSidebarOpen,
        activeTab,
        setActiveTab,
        handleSignOut,
        inboxConversations
    } = useInboxStore();

    const onSignOut = () => {
        handleSignOut(() => router.push('/login'));
    };

    const navTo = (tab: Parameters<typeof setActiveTab>[0]) => {
        setActiveTab(tab);
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setSidebarOpen(false);
        }
    };

    const unassignedCount = inboxConversations.filter(c => c.status === 'open' && c.mode === 'human').length;


    return (
        <>
            {/* Backdrop Overlay for mobile drawer */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40 md:hidden animate-in fade-in duration-200"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
            
            <aside className={`bg-card border-r flex flex-col shrink-0 transition-all duration-300 fixed md:relative inset-y-0 left-0 z-45 md:z-10 ${
                sidebarOpen 
                    ? 'w-64 translate-x-0' 
                    : 'w-[70px] -translate-x-full md:translate-x-0'
            }`}>
            <div className="p-4 border-b flex items-center justify-between shrink-0 h-[70px]">
                {sidebarOpen && (
                    <div className="flex items-center gap-2 truncate">
                        <Bot size={22} className="text-primary shrink-0 animate-bounce" />
                        <span className="font-extrabold text-sm truncate">{chatbot?.name || 'Support Bot'}</span>
                    </div>
                )}
                {!sidebarOpen && (
                    <Bot size={22} className="text-primary mx-auto animate-bounce" />
                )}
                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="ml-auto hover:bg-muted"
                >
                    <ChevronLeft className={`h-4 w-4 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
                </Button>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto min-h-0 overscroll-contain">
                <Button
                    variant={activeTab === 'inbox' ? 'secondary' : 'ghost'}
                    className="w-full justify-start text-indigo-600 dark:text-indigo-400 font-semibold hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20"
                    onClick={() => navTo('inbox')}
                >
                    <Inbox size={18} className="mr-2" />
                    {sidebarOpen && (
                        <div className="flex items-center justify-between w-full">
                            <span>Live Support</span>
                            {unassignedCount > 0 && (
                                <span className="bg-rose-500 text-white font-bold text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                                    {unassignedCount}
                                </span>
                            )}
                        </div>
                    )}
                </Button>

                <Button
                    variant={activeTab === 'tickets' ? 'secondary' : 'ghost'}
                    className="w-full justify-start hover:bg-muted"
                    onClick={() => navTo('tickets')}
                >
                    <Trello size={18} className="mr-2 text-rose-500" />
                    {sidebarOpen && <span>Tickets Board</span>}
                </Button>

                <Button
                    variant={activeTab === 'bookings' ? 'secondary' : 'ghost'}
                    className="w-full justify-start hover:bg-muted"
                    onClick={() => navTo('bookings')}
                >
                    <Calendar size={18} className="mr-2 text-indigo-500" />
                    {sidebarOpen && <span>Bookings</span>}
                </Button>

                <Button
                    variant={activeTab === 'organization' ? 'secondary' : 'ghost'}
                    className="w-full justify-start hover:bg-muted"
                    onClick={() => navTo('organization')}
                >
                    <Users size={18} className="mr-2 text-emerald-500" />
                    {sidebarOpen && <span>Organization</span>}
                </Button>

                <Button
                    variant={activeTab === 'knowledge' ? 'secondary' : 'ghost'}
                    className="w-full justify-start hover:bg-muted"
                    onClick={() => navTo('knowledge')}
                >
                    <Database size={18} className="mr-2 text-violet-500" />
                    {sidebarOpen && <span>Knowledge Base</span>}
                </Button>
            </nav>

            <div className="p-4 border-t space-y-2 shrink-0">
                <Button
                    variant={activeTab === 'analytics' ? 'secondary' : 'ghost'}
                    className="w-full justify-start hover:bg-muted"
                    onClick={() => navTo('analytics')}
                >
                    <BarChart3 size={18} className="mr-2 text-sky-500" />
                    {sidebarOpen && <span>Analytics</span>}
                </Button>
                <Button
                    variant={activeTab === 'settings' ? 'secondary' : 'ghost'}
                    className="w-full justify-start hover:bg-muted"
                    onClick={() => navTo('settings')}
                >
                    <Settings size={18} className="mr-2 text-amber-500" />
                    {sidebarOpen && <span>Settings</span>}
                </Button>
                <Button 
                    variant="ghost" 
                    className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-destructive/10"
                    onClick={onSignOut}
                >
                    <LogOut size={18} className="mr-2" />
                    {sidebarOpen && <span>Sign Out</span>}
                </Button>
            </div>
        </aside>
    </>
    );
}
