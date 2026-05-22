"use client";
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/lib/auth-client';
import { toast } from 'sonner';

// Import Broken Down Subcomponents
import SetupScreen from '@/components/dashboard/SetupScreen';
import Sidebar from '@/components/dashboard/Sidebar';
import InboxTab from '@/components/dashboard/InboxTab';
import OrganizationTab from '@/components/dashboard/OrganizationTab';
import AnalyticsTab from '@/components/dashboard/AnalyticsTab';
import SettingsTab from '@/components/dashboard/SettingsTab';
import KnowledgeBaseTab from '@/components/dashboard/KnowledgeBaseTab';

export default function Dashboard() {
    const router = useRouter();
    
    // Auth Session
    const { data: session, isPending: authPending } = useSession();

    // Standard Chatbot Details States
    const [chatbot, setChatbot] = useState<any>(null);
    const [hasBot, setHasBot] = useState<boolean | null>(null); // null represents loading
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [documents, setDocuments] = useState<any[]>([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    
    // Tabs Support - Default is live support Inbox now
    const [activeTab, setActiveTab] = useState<'analytics' | 'settings' | 'inbox' | 'organization' | 'knowledge'>('inbox');
    
    // Analytics
    const [analytics, setAnalytics] = useState({
        tokenUsageData: [] as Array<{ time: string; value: number }>,
        totalTokens: 0,
        totalMessages: 0,
        totalConversations: 0,
        userMessages: 0,
        modelMessages: 0,
        avgTokensPerMessage: 0,
        avgMessagesPerConversation: 0,
        lastActivity: null as string | null,
        messageCount: 0
    });
    const [loadingAnalytics, setLoadingAnalytics] = useState(false);
    const [embedCodeCopied, setEmbedCodeCopied] = useState(false);

    // ==========================================
    // INTERCOM LIVE SUPPORT INBOX STATES
    // ==========================================
    const [inboxConversations, setInboxConversations] = useState<any[]>([]);
    const [inboxCurrentConvId, setInboxCurrentConvId] = useState<string | null>(null);
    const [inboxMessages, setInboxMessages] = useState<any[]>([]);
    const [inboxInput, setInboxInput] = useState('');
    const [inboxSending, setInboxSending] = useState(false);
    const [inboxFilter, setInboxFilter] = useState<'all' | 'open' | 'closed'>('open');
    const [inboxModeFilter, setInboxModeFilter] = useState<'all' | 'ai' | 'human'>('all');
    const inboxMessagesEndRef = useRef<HTMLDivElement>(null);

    // ==========================================
    // MULTI-TENANT ORGANIZATION STATES
    // ==========================================
    const [organizations, setOrganizations] = useState<any[]>([]);
    const [orgMembers, setOrgMembers] = useState<any[]>([]);
    const [loadingOrgs, setLoadingOrgs] = useState(false);
    const [createOrgName, setCreateOrgName] = useState('');
    const [joinOrgCode, setJoinOrgCode] = useState('');
    const [creatingOrg, setCreatingOrg] = useState(false);
    const [joiningOrg, setJoiningOrg] = useState(false);
    const [orgError, setOrgError] = useState<string | null>(null);

    // Setup Form States (for first chatbot creation)
    const [setupName, setSetupName] = useState('');
    const [setupFiles, setSetupFiles] = useState<File[]>([]);
    const [setupLoading, setSetupLoading] = useState(false);

    // Redirect to login if unauthenticated
    useEffect(() => {
        if (!authPending && !session) {
            router.push('/login');
        }
    }, [session, authPending, router]);

    // Fetch primary Chatbot on load (Selecting the first one for single chatbot logic)
    const fetchChatbot = async () => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots`, {
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Failed to fetch chatbot');
            const data = await res.json();
            const bots = data.chatbots || [];
            if (bots.length > 0) {
                setChatbot(bots[0]);
                setName(bots[0].name);
                setSuggestedQuestions(bots[0].suggestedQuestions || []);
                setHasBot(true);
            } else {
                setHasBot(false);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (session) {
            fetchChatbot();
        }
    }, [session]);

    // Fetch analytics data
    useEffect(() => {
        if (!chatbot?.id || activeTab !== 'analytics') return;
        const fetchAnalytics = async () => {
            setLoadingAnalytics(true);
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/analytics`, {
                    credentials: 'include',
                });
                if (res.ok) {
                    const data = await res.json();
                    setAnalytics(data);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoadingAnalytics(false);
            }
        };

        fetchAnalytics();
    }, [chatbot?.id, activeTab]);

    // ==========================================
    // INBOX POLLING & LIVE UPDATES
    // ==========================================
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

    // ==========================================
    // ORGANIZATIONS & TEAM DIRECTORY LOADING
    // ==========================================
    useEffect(() => {
        if (activeTab !== 'organization' && activeTab !== 'settings') return;

        const fetchOrgsData = async () => {
            setLoadingOrgs(true);
            setOrgError(null);
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                const orgsRes = await fetch(`${apiUrl}/api/organizations`, {
                    credentials: 'include',
                });
                if (orgsRes.ok) {
                    const orgsData = await orgsRes.json();
                    setOrganizations(orgsData.organizations || []);
                }

                if (chatbot?.organizationId) {
                    const membersRes = await fetch(`${apiUrl}/api/organizations/${chatbot.organizationId}/members`, {
                        credentials: 'include',
                    });
                    if (membersRes.ok) {
                        const membersData = await membersRes.json();
                        setOrgMembers(membersData.members || []);
                    }
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoadingOrgs(false);
            }
        };

        fetchOrgsData();
    }, [activeTab, chatbot?.organizationId]);

    // ==========================================
    // ACTION HANDLERS
    // ==========================================

    // Log Out
    const handleSignOut = async () => {
        try {
            const { signOut } = await import('@/lib/auth-client');
            await signOut();
            router.push('/login');
        } catch (err) {
            console.error('Error signing out:', err);
        }
    };

    // First Chatbot setup creation
    const handleSetupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (setupFiles.length === 0) return toast.error("Please select at least one knowledge base file");
        setSetupLoading(true);

        const formData = new FormData();
        for (let i = 0; i < setupFiles.length; i++) {
            formData.append('files', setupFiles[i]);
        }
        formData.append('name', setupName.trim() || 'My Support Assistant');

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/upload`, {
                method: 'POST',
                body: formData,
                credentials: 'include',
            });
            if (res.ok) {
                await fetchChatbot(); // Reload chatbot state
            } else {
                const error = await res.json();
                toast.error(error.error || 'Upload failed');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error creating chatbot');
        } finally {
            setSetupLoading(false);
        }
    };

    // Delete Chatbot (marks hasBot as false)
    const handleDelete = async () => {
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                setChatbot(null);
                setHasBot(false);
                setActiveTab('inbox');
            }
        } catch (e) {
            console.error(e);
        }
    };

    // Update settings (Name / Welcome Message)
    const handleUpdateSettings = async () => {
        if (!chatbot?.id) return;
        setSaving(true);
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, welcomeMessage: chatbot.welcomeMessage, suggestedQuestions }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setChatbot(data.chatbot);
                setSuggestedQuestions(data.chatbot.suggestedQuestions || []);
                toast.success("Settings updated successfully!");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSaving(false);
        }
    };

    // Update file/knowledge base
    const handleUpdateFile = async () => {
        if (files.length === 0 || !chatbot?.id) return;
        setUploading(true);
        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('files', files[i]);
        }
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/file`, {
                method: 'PUT',
                body: formData,
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setChatbot(data.chatbot);
                setFiles([]);
                await fetchDocuments(chatbot.id);
                toast.success("Knowledge base files uploaded successfully!");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setUploading(false);
        }
    };

    const fetchDocuments = async (botId: string) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${botId}/documents`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setDocuments(data.documents || []);
            }
        } catch (e) {
            console.error("Error fetching documents:", e);
        }
    };

    const handleDeleteDocument = async (docId: string) => {
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/documents/${docId}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                fetchDocuments(chatbot.id);
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to delete document');
            }
        } catch (e) {
            console.error("Error deleting document:", e);
            toast.error('Failed to delete document');
        }
    };

    // Polling and fetching documents
    useEffect(() => {
        if (!chatbot?.id) {
            setDocuments([]);
            return;
        }

        fetchDocuments(chatbot.id);

        let interval: NodeJS.Timeout | null = null;
        const hasProcessing = documents.some(doc => doc.status === 'processing');
        if (hasProcessing) {
            interval = setInterval(() => {
                fetchDocuments(chatbot.id);
            }, 3000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [chatbot?.id, documents.some(doc => doc.status === 'processing')]);

    const handleCopyEmbedCode = () => {
        if (!chatbot?.id) return;
        const scriptCode = `<script>
  window.ragchatConfig = {
    chatbotId: "${chatbot.id}",
    apiHost: "${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}"
  };
</script>
<script src="${process.env.NEXT_PUBLIC_WIDGET_URL || 'http://localhost:5173/widget.js'}" async></script>`;
        navigator.clipboard.writeText(scriptCode);
        setEmbedCodeCopied(true);
        setTimeout(() => setEmbedCodeCopied(false), 2000);
    };

    // ==========================================
    // INBOX ACTION OPERATIONS
    // ==========================================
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
                
                // Instantly update conversations list state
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

    // ==========================================
    // MULTI-TENANT ORG ACTION HANDLERS
    // ==========================================
    const handleLinkOrganization = async (orgId: string | null) => {
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/organization`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ organizationId: orgId }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setChatbot(data.chatbot);
                toast.success("Linked organization changed successfully!");
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateOrganization = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!createOrgName.trim() || creatingOrg) return;

        setCreatingOrg(true);
        setOrgError(null);
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/organizations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: createOrgName.trim() }),
                credentials: 'include',
            });
            const data = await res.json();
            if (res.ok) {
                setCreateOrgName('');
                await handleLinkOrganization(data.organization.id);
                
                // Refetch organizations list
                const orgsRes = await fetch(`${apiUrl}/api/organizations`, {
                    credentials: 'include',
                });
                if (orgsRes.ok) {
                    const orgsData = await orgsRes.json();
                    setOrganizations(orgsData.organizations || []);
                }
            } else {
                setOrgError(data.error || 'Failed to create organization');
            }
        } catch (e) {
            console.error(e);
            setOrgError('An unexpected error occurred');
        } finally {
            setCreatingOrg(false);
        }
    };

    const handleJoinOrganization = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!joinOrgCode.trim() || joiningOrg) return;

        setJoiningOrg(true);
        setOrgError(null);
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/organizations/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ inviteCode: joinOrgCode.trim() }),
                credentials: 'include',
            });
            const data = await res.json();
            if (res.ok) {
                setJoinOrgCode('');
                await handleLinkOrganization(data.organization.id);
                
                // Refetch organizations list
                const orgsRes = await fetch(`${apiUrl}/api/organizations`, {
                    credentials: 'include',
                });
                if (orgsRes.ok) {
                    const orgsData = await orgsRes.json();
                    setOrganizations(orgsData.organizations || []);
                }
            } else {
                setOrgError(data.error || 'Failed to join organization');
            }
        } catch (e) {
            console.error(e);
            setOrgError('An unexpected error occurred');
        } finally {
            setJoiningOrg(false);
        }
    };

    // Initial Loading Skeleton Screen
    if (loading || authPending || hasBot === null) {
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

    // ONBOARDING SETUP: Show when no chatbot is configured
    if (hasBot === false) {
        return (
            <SetupScreen 
                setupName={setupName}
                setSetupName={setSetupName}
                setupFiles={setupFiles}
                setSetupFiles={setSetupFiles}
                setupLoading={setupLoading}
                handleSetupSubmit={handleSetupSubmit}
                handleSignOut={handleSignOut}
            />
        );
    }

    // ACTIVE COCKPIT WORKSPACE
    return (
        <div className="flex h-screen bg-background overflow-hidden select-none">
            {/* Sidebar Navigation */}
            <Sidebar 
                chatbot={chatbot}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                inboxConversations={inboxConversations}
                handleSignOut={handleSignOut}
            />

            {/* Main Tabs Workspace Viewport */}
            <main className="flex-1 overflow-hidden h-screen min-w-0 flex flex-col relative z-0">
                {activeTab === 'inbox' && (
                    <InboxTab 
                        inboxConversations={inboxConversations}
                        inboxCurrentConvId={inboxCurrentConvId}
                        setInboxCurrentConvId={setInboxCurrentConvId}
                        inboxMessages={inboxMessages}
                        inboxInput={inboxInput}
                        setInboxInput={setInboxInput}
                        inboxSending={inboxSending}
                        inboxFilter={inboxFilter}
                        setInboxFilter={setInboxFilter}
                        inboxModeFilter={inboxModeFilter}
                        setInboxModeFilter={setInboxModeFilter}
                        inboxMessagesEndRef={inboxMessagesEndRef}
                        handleSendInboxReply={handleSendInboxReply}
                        handleAssignInboxConversation={handleAssignInboxConversation}
                        handleToggleInboxMode={handleToggleInboxMode}
                        handleToggleInboxStatus={handleToggleInboxStatus}
                        chatbot={chatbot}
                        session={session}
                    />
                )}

                {activeTab === 'organization' && (
                    <OrganizationTab 
                        chatbot={chatbot}
                        organizations={organizations}
                        orgMembers={orgMembers}
                        loadingOrgs={loadingOrgs}
                        createOrgName={createOrgName}
                        setCreateOrgName={setCreateOrgName}
                        joinOrgCode={joinOrgCode}
                        setJoinOrgCode={setJoinOrgCode}
                        creatingOrg={creatingOrg}
                        joiningOrg={joiningOrg}
                        orgError={orgError}
                        handleLinkOrganization={handleLinkOrganization}
                        handleCreateOrganization={handleCreateOrganization}
                        handleJoinOrganization={handleJoinOrganization}
                    />
                )}

                {activeTab === 'analytics' && (
                    <AnalyticsTab 
                        analytics={analytics}
                        loadingAnalytics={loadingAnalytics}
                    />
                )}

                {activeTab === 'settings' && (
                    <SettingsTab 
                        chatbot={chatbot}
                        setChatbot={setChatbot}
                        name={name}
                        setName={setName}
                        suggestedQuestions={suggestedQuestions}
                        setSuggestedQuestions={setSuggestedQuestions}
                        saving={saving}
                        embedCodeCopied={embedCodeCopied}
                        handleUpdateSettings={handleUpdateSettings}
                        handleCopyEmbedCode={handleCopyEmbedCode}
                        handleDelete={handleDelete}
                    />
                )}

                {activeTab === 'knowledge' && (
                    <KnowledgeBaseTab 
                        chatbot={chatbot}
                        files={files}
                        setFiles={setFiles}
                        uploading={uploading}
                        handleUpdateFile={handleUpdateFile}
                        documents={documents}
                        handleDeleteDocument={handleDeleteDocument}
                        fetchDocuments={fetchDocuments}
                    />
                )}
            </main>
        </div>
    );
}
