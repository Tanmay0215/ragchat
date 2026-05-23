"use client";
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface InboxContextType {
    inboxConversations: any[];
    setInboxConversations: React.Dispatch<React.SetStateAction<any[]>>;
    inboxCurrentConvId: string | null;
    setInboxCurrentConvId: (id: string | null) => void;
    inboxMessages: any[];
    inboxInput: string;
    setInboxInput: (val: string) => void;
    inboxSending: boolean;
    inboxFilter: 'all' | 'open' | 'closed';
    setInboxFilter: (filter: 'all' | 'open' | 'closed') => void;
    inboxModeFilter: 'all' | 'ai' | 'human';
    setInboxModeFilter: (filter: 'all' | 'ai' | 'human') => void;
    inboxMessagesEndRef: React.RefObject<HTMLDivElement | null>;
    handleSendInboxReply: (e: React.FormEvent) => void;
    handleAssignInboxConversation: (userId: string | null) => void;
    handleToggleInboxMode: (currentMode: 'ai' | 'human') => void;
    handleToggleInboxStatus: (currentStatus: 'open' | 'closed') => void;
    handleDeleteInboxConversation: (conversationId: string) => Promise<void>;
    chatbot: any;
    session: any;
}

const InboxContext = createContext<InboxContextType | undefined>(undefined);

export function InboxProvider({ 
    children, 
    chatbot, 
    session,
    activeTab
}: { 
    children: React.ReactNode; 
    chatbot: any; 
    session: any;
    activeTab: string;
}) {
    const [inboxConversations, setInboxConversations] = useState<any[]>([]);
    const [inboxCurrentConvId, setInboxCurrentConvId] = useState<string | null>(null);
    const [inboxMessages, setInboxMessages] = useState<any[]>([]);
    const [inboxInput, setInboxInput] = useState('');
    const [inboxSending, setInboxSending] = useState(false);
    const [inboxFilter, setInboxFilter] = useState<'all' | 'open' | 'closed'>('open');
    const [inboxModeFilter, setInboxModeFilter] = useState<'all' | 'ai' | 'human'>('all');
    const inboxMessagesEndRef = useRef<HTMLDivElement | null>(null);

    // Fetch inbox conversations on interval
    useEffect(() => {
        if (!chatbot?.id || activeTab !== 'inbox') return;

        const fetchInboxConversations = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/conversations`, {
                    credentials: 'include',
                });
                if (res.ok) {
                    const data = await res.json();
                    setInboxConversations(data.conversations || []);
                }
            } catch (e) {
                console.error(e);
            }
        };

        fetchInboxConversations();
        const interval = setInterval(fetchInboxConversations, 3000);
        return () => clearInterval(interval);
    }, [chatbot?.id, activeTab]);

    // Fetch message history on interval
    useEffect(() => {
        if (activeTab !== 'inbox' || !inboxCurrentConvId) {
            setInboxMessages([]);
            return;
        }

        const fetchInboxMessages = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                const res = await fetch(`${apiUrl}/api/conversations/${inboxCurrentConvId}/messages`, {
                    credentials: 'include',
                });
                if (res.ok) {
                    const data = await res.json();
                    setInboxMessages(data.messages || []);
                }
            } catch (e) {
                console.error(e);
            }
        };

        fetchInboxMessages();
        const interval = setInterval(fetchInboxMessages, 2500);
        return () => clearInterval(interval);
    }, [inboxCurrentConvId, activeTab]);

    // Scroll to end of messages
    useEffect(() => {
        if (inboxMessages.length > 0) {
            inboxMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [inboxMessages.length]);

    const handleSendInboxReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inboxInput.trim() || !inboxCurrentConvId || inboxSending || !chatbot?.id) return;

        setInboxSending(true);
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${inboxCurrentConvId}/agent-message`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: inboxInput.trim() }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setInboxMessages(prev => [...prev, data.message]);
                setInboxInput('');
                
                const convRes = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/conversations`, {
                    credentials: 'include',
                });
                if (convRes.ok) {
                    const convData = await convRes.json();
                    setInboxConversations(convData.conversations || []);
                }
            }
        } catch (e) {
            console.error(e);
        } finally {
            setInboxSending(false);
        }
    };

    const handleAssignInboxConversation = async (userId: string | null) => {
        if (!inboxCurrentConvId || !chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${inboxCurrentConvId}/assign`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ assignedToId: userId }),
                credentials: 'include',
            });
            if (res.ok) {
                const convRes = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/conversations`, {
                    credentials: 'include',
                });
                if (convRes.ok) {
                    const convData = await convRes.json();
                    setInboxConversations(convData.conversations || []);
                }
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleToggleInboxMode = async (currentMode: 'ai' | 'human') => {
        if (!inboxCurrentConvId || !chatbot?.id) return;
        const newMode = currentMode === 'ai' ? 'human' : 'ai';
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${inboxCurrentConvId}/mode`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: newMode }),
                credentials: 'include',
            });
            if (res.ok) {
                const convRes = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/conversations`, {
                    credentials: 'include',
                });
                if (convRes.ok) {
                    const convData = await convRes.json();
                    setInboxConversations(convData.conversations || []);
                }
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleToggleInboxStatus = async (currentStatus: 'open' | 'closed') => {
        if (!inboxCurrentConvId || !chatbot?.id) return;
        const newStatus = currentStatus === 'open' ? 'closed' : 'open';
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${inboxCurrentConvId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
                credentials: 'include',
            });
            if (res.ok) {
                const convRes = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/conversations`, {
                    credentials: 'include',
                });
                if (convRes.ok) {
                    const convData = await convRes.json();
                    setInboxConversations(convData.conversations || []);
                }
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleDeleteInboxConversation = async (conversationId: string) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${conversationId}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                toast.success("Conversation deleted successfully");
                if (inboxCurrentConvId === conversationId) {
                    setInboxCurrentConvId(null);
                }
                setInboxConversations(prev => prev.filter(c => c.id !== conversationId));
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to delete conversation');
            }
        } catch (e) {
            console.error(e);
            toast.error('Failed to delete conversation');
        }
    };

    return (
        <InboxContext.Provider value={{
            inboxConversations,
            setInboxConversations,
            inboxCurrentConvId,
            setInboxCurrentConvId,
            inboxMessages,
            inboxInput,
            setInboxInput,
            inboxSending,
            inboxFilter,
            setInboxFilter,
            inboxModeFilter,
            setInboxModeFilter,
            inboxMessagesEndRef,
            handleSendInboxReply,
            handleAssignInboxConversation,
            handleToggleInboxMode,
            handleToggleInboxStatus,
            handleDeleteInboxConversation,
            chatbot,
            session
        }}>
            {children}
        </InboxContext.Provider>
    );
}

export function useInbox() {
    const context = useContext(InboxContext);
    if (context === undefined) {
        throw new Error('useInbox must be used within an InboxProvider');
    }
    return context;
}
