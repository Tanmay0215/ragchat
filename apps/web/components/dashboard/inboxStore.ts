import { create } from 'zustand';
import { toast } from 'sonner';

interface AnalyticsType {
    tokenUsageData: Array<{ time: string; value: number }>;
    messageUsageData?: Array<{ time: string; value: number }>;
    conversationUsageData?: Array<{ time: string; value: number }>;
    totalTokens: number;
    totalMessages: number;
    totalConversations: number;
    userMessages: number;
    modelMessages: number;
    avgTokensPerMessage: number;
    avgMessagesPerConversation: number;
    lastActivity: string | null;
    messageCount: number;
}

type ActiveTab = 'analytics' | 'settings' | 'inbox' | 'organization' | 'knowledge' | 'tickets' | 'bookings';

interface InboxState {
    // Top-level Dashboard States
    chatbot: any | null;
    hasBot: boolean | null;
    loading: boolean;
    name: string;
    suggestedQuestions: string[];
    files: File[];
    saving: boolean;
    uploading: boolean;
    documents: any[];
    sidebarOpen: boolean;
    activeTab: ActiveTab;
    session: any | null;
    tickets: any[];
    loadingTickets: boolean;
    bookings: any[];
    loadingBookings: boolean;
    availabilities: any[];

    // Analytics States
    analytics: AnalyticsType;
    loadingAnalytics: boolean;
    embedCodeCopied: boolean;

    // Organization States
    organizations: any[];
    orgMembers: any[];
    loadingOrgs: boolean;
    createOrgName: string;
    joinOrgCode: string;
    creatingOrg: boolean;
    joiningOrg: boolean;
    orgError: string | null;

    // Onboarding Setup States
    setupName: string;
    setupFiles: File[];
    setupLink: string;
    setupTemplates: string[];
    setupLoading: boolean;
    setupOrgType: 'create' | 'join';
    setupOrgName: string;
    setupOrgCode: string;

    // Inbox States
    inboxConversations: any[];
    inboxCurrentConvId: string | null;
    inboxMessages: any[];
    inboxInput: string;
    inboxSending: boolean;
    inboxFilter: 'all' | 'open' | 'closed' | 'bookmarked';
    inboxModeFilter: 'all' | 'ai' | 'human';

    // State Setters
    setChatbot: (chatbot: any) => void;
    setHasBot: (hasBot: boolean | null) => void;
    setLoading: (loading: boolean) => void;
    setName: (name: string) => void;
    setSuggestedQuestions: (questions: string[]) => void;
    setFiles: (files: File[]) => void;
    setSaving: (saving: boolean) => void;
    setUploading: (uploading: boolean) => void;
    setDocuments: (documents: any[]) => void;
    setSidebarOpen: (sidebarOpen: boolean) => void;
    setActiveTab: (tab: ActiveTab) => void;
    setSession: (session: any) => void;
    setAnalytics: (analytics: AnalyticsType) => void;
    setLoadingAnalytics: (loading: boolean) => void;
    setEmbedCodeCopied: (embedCodeCopied: boolean) => void;

    // Organization Setters
    setCreateOrgName: (val: string) => void;
    setJoinOrgCode: (val: string) => void;
    setOrgError: (error: string | null) => void;

    // Setup Setters
    setSetupName: (val: string) => void;
    setSetupFiles: (files: File[]) => void;
    setSetupLink: (link: string) => void;
    setSetupTemplates: (templates: string[]) => void;
    setSetupOrgType: (type: 'create' | 'join') => void;
    setSetupOrgName: (name: string) => void;
    setSetupOrgCode: (code: string) => void;

    // Inbox Setters
    setInboxCurrentConvId: (id: string | null) => void;
    setInboxInput: (val: string) => void;
    setInboxFilter: (filter: 'all' | 'open' | 'closed' | 'bookmarked') => void;
    setInboxModeFilter: (filter: 'all' | 'ai' | 'human') => void;

    // Core Dashboard & Setup Actions
    fetchChatbot: () => Promise<void>;
    fetchAnalytics: () => Promise<void>;
    fetchDocuments: (botId?: string) => Promise<void>;
    handleSignOut: (routerRedirect: () => void) => Promise<void>;
    handleSetupSubmit: (e?: React.FormEvent) => Promise<void>;
    handleDelete: () => Promise<void>;
    handleUpdateSettings: () => Promise<void>;
    handleUpdateFile: () => Promise<void>;
    handleDeleteDocument: (docId: string) => Promise<void>;
    handleCopyEmbedCode: () => void;
    handleAddLink: (link: string) => Promise<void>;

    // Organization Actions
    fetchOrgsData: () => Promise<void>;
    handleLinkOrganization: (orgId: string | null) => Promise<void>;
    handleCreateOrganization: (e?: React.FormEvent) => Promise<void>;
    handleJoinOrganization: (e?: React.FormEvent) => Promise<void>;
    handleDeleteOrganization: (orgId: string) => Promise<void>;

    // Inbox Actions
    fetchInboxConversations: () => Promise<void>;
    fetchInboxMessages: () => Promise<void>;
    handleSendInboxReply: (e?: React.FormEvent) => Promise<void>;
    handleAssignInboxConversation: (userId: string | null) => Promise<void>;
    handleToggleInboxMode: (currentMode: 'ai' | 'human') => Promise<void>;
    handleToggleInboxStatus: (currentStatus: 'open' | 'closed') => Promise<void>;
    handleDeleteInboxConversation: (conversationId: string) => Promise<void>;
    handleUpdateConversation: (id: string, updates: { title?: string; isBookmarked?: boolean }) => Promise<void>;
    // Document Actions
    handleUpdateDocumentPublicStatus: (docId: string, isPublicArticle: boolean) => Promise<void>;

    // Ticket Actions
    fetchTickets: () => Promise<void>;
    handleCreateTicket: (payload: { title: string; description?: string; priority?: string; status?: string; conversationId?: string | null; assignedToId?: string | null }) => Promise<any>;
    handleUpdateTicket: (id: string, updates: { title?: string; description?: string; status?: string; priority?: string; assignedToId?: string | null; conversationId?: string | null }) => Promise<void>;
    handleDeleteTicket: (id: string) => Promise<void>;
    fetchBookings: () => Promise<void>;
    handleCreateBooking: (payload: { title: string; customerName: string; customerEmail: string; startTime: string; endTime: string; conversationId?: string | null; assignedToId?: string | null; status?: string }) => Promise<any>;
    handleUpdateBooking: (id: string, updates: { title?: string; customerName?: string; customerEmail?: string; startTime?: string; endTime?: string; status?: string; assignedToId?: string | null; conversationId?: string | null }) => Promise<void>;
    handleDeleteBooking: (id: string) => Promise<void>;
    importGoogleCalendar: (events: Array<{ title: string; startTime: string; endTime: string }>) => Promise<void>;
    handleSaveAvailability: (slots: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>) => Promise<void>;
    handleUpdateOrganizationName: (orgId: string, name: string) => Promise<void>;
    handleMockInviteMember: (orgId: string, email: string) => Promise<void>;
}

export const useInboxStore = create<InboxState>((set, get) => ({
    // Top-level Dashboard States
    chatbot: null,
    hasBot: null,
    loading: true,
    name: '',
    suggestedQuestions: [],
    files: [],
    saving: false,
    uploading: false,
    documents: [],
    sidebarOpen: true,
    activeTab: 'inbox',
    session: null,
    tickets: [],
    loadingTickets: false,
    bookings: [],
    loadingBookings: false,
    availabilities: [],

    // Analytics States
    analytics: {
        tokenUsageData: [],
        messageUsageData: [],
        conversationUsageData: [],
        totalTokens: 0,
        totalMessages: 0,
        totalConversations: 0,
        userMessages: 0,
        modelMessages: 0,
        avgTokensPerMessage: 0,
        avgMessagesPerConversation: 0,
        lastActivity: null,
        messageCount: 0
    },
    loadingAnalytics: false,
    embedCodeCopied: false,

    // Organization States
    organizations: [],
    orgMembers: [],
    loadingOrgs: false,
    createOrgName: '',
    joinOrgCode: '',
    creatingOrg: false,
    joiningOrg: false,
    orgError: null,

    // Onboarding Setup States
    setupName: '',
    setupFiles: [],
    setupLink: '',
    setupTemplates: [],
    setupLoading: false,
    setupOrgType: 'create' as const,
    setupOrgName: '',
    setupOrgCode: '',

    // Inbox States
    inboxConversations: [],
    inboxCurrentConvId: null,
    inboxMessages: [],
    inboxInput: '',
    inboxSending: false,
    inboxFilter: 'open',
    inboxModeFilter: 'all',

    // State Setters
    setChatbot: (chatbot) => set({ chatbot }),
    setHasBot: (hasBot) => set({ hasBot }),
    setLoading: (loading) => set({ loading }),
    setName: (name) => set({ name }),
    setSuggestedQuestions: (suggestedQuestions) => set({ suggestedQuestions }),
    setFiles: (files) => set({ files }),
    setSaving: (saving) => set({ saving }),
    setUploading: (uploading) => set({ uploading }),
    setDocuments: (documents) => set({ documents }),
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    setActiveTab: (activeTab) => set({ activeTab }),
    setSession: (session) => set({ session }),
    setTickets: (tickets: any[]) => set({ tickets }),
    setAnalytics: (analytics) => set({ analytics }),
    setLoadingAnalytics: (loadingAnalytics) => set({ loadingAnalytics }),
    setEmbedCodeCopied: (embedCodeCopied) => set({ embedCodeCopied }),

    // Organization Setters
    setCreateOrgName: (createOrgName) => set({ createOrgName }),
    setJoinOrgCode: (joinOrgCode) => set({ joinOrgCode }),
    setOrgError: (orgError) => set({ orgError }),

    // Setup Setters
    setSetupName: (setupName) => set({ setupName }),
    setSetupFiles: (setupFiles) => set({ setupFiles }),
    setSetupLink: (setupLink) => set({ setupLink }),
    setSetupTemplates: (setupTemplates) => set({ setupTemplates }),
    setSetupOrgType: (setupOrgType) => set({ setupOrgType }),
    setSetupOrgName: (setupOrgName) => set({ setupOrgName }),
    setSetupOrgCode: (setupOrgCode) => set({ setupOrgCode }),

    // Inbox Setters
    setInboxCurrentConvId: (id) => set({ inboxCurrentConvId: id }),
    setInboxInput: (val) => set({ inboxInput: val }),
    setInboxFilter: (filter) => set({ inboxFilter: filter }),
    setInboxModeFilter: (filter) => set({ inboxModeFilter: filter }),

    // Core Dashboard & Setup Actions
    fetchChatbot: async () => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots`, {
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Failed to fetch chatbot');
            const data = await res.json();
            const bots = data.chatbots || [];
            if (bots.length > 0) {
                set({
                    chatbot: bots[0],
                    name: bots[0].name,
                    suggestedQuestions: bots[0].suggestedQuestions || [],
                    hasBot: true
                });
            } else {
                set({ hasBot: false });
            }
        } catch (error) {
            console.error(error);
        } finally {
            set({ loading: false });
        }
    },

    fetchAnalytics: async () => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        set({ loadingAnalytics: true });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/analytics`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ analytics: data });
            }
        } catch (e) {
            console.error(e);
        } finally {
            set({ loadingAnalytics: false });
        }
    },

    fetchDocuments: async (botId) => {
        const targetId = botId || get().chatbot?.id;
        if (!targetId) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${targetId}/documents`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ documents: data.documents || [] });
            }
        } catch (e) {
            console.error("Error fetching documents:", e);
        }
    },

    handleSignOut: async (routerRedirect) => {
        try {
            const { signOut } = await import('@/lib/auth-client');
            await signOut();
            routerRedirect();
        } catch (err) {
            console.error('Error signing out:', err);
        }
    },

    handleSetupSubmit: async (e) => {
        if (e) e.preventDefault();
        const { setupFiles, setupName, setupLink, setupTemplates, setupOrgType, setupOrgName, setupOrgCode } = get();
        set({ setupLoading: true });

        const formData = new FormData();
        for (let i = 0; i < setupFiles.length; i++) {
            formData.append('files', setupFiles[i]);
        }
        if (setupLink.trim()) {
            formData.append('link', setupLink.trim());
        }
        formData.append('name', setupName.trim() || 'My Support Assistant');
        formData.append('starterTemplates', JSON.stringify(setupTemplates));

        if (setupOrgType === 'create' && setupOrgName.trim()) {
            formData.append('orgName', setupOrgName.trim());
        } else if (setupOrgType === 'join' && setupOrgCode.trim()) {
            formData.append('orgInviteCode', setupOrgCode.trim());
        }

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/upload`, {
                method: 'POST',
                body: formData,
                credentials: 'include',
            });
            if (res.ok) {
                await get().fetchChatbot();
            } else {
                const error = await res.json();
                toast.error(error.error || 'Upload failed');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error creating chatbot');
        } finally {
            set({ setupLoading: false });
        }
    },

    handleDelete: async () => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                set({
                    chatbot: null,
                    hasBot: false,
                    activeTab: 'inbox'
                });
            }
        } catch (e) {
            console.error(e);
        }
    },

    handleUpdateSettings: async () => {
        const { chatbot, name, suggestedQuestions } = get();
        if (!chatbot?.id) return;
        set({ saving: true });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    name, 
                    welcomeMessage: chatbot.welcomeMessage, 
                    suggestedQuestions,
                    teaserEnabled: chatbot.teaserEnabled,
                    teaserTitle: chatbot.teaserTitle,
                    teaserSubtitle: chatbot.teaserSubtitle
                }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({
                    chatbot: data.chatbot,
                    suggestedQuestions: data.chatbot.suggestedQuestions || []
                });
                toast.success("Settings updated successfully!");
            }
        } catch (e) {
            console.error(e);
        } finally {
            set({ saving: false });
        }
    },

    handleUpdateFile: async () => {
        const { files, chatbot } = get();
        if (files.length === 0 || !chatbot?.id) return;
        set({ uploading: true });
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
                set({
                    chatbot: data.chatbot,
                    files: []
                });
                await get().fetchDocuments(chatbot.id);
                toast.success("Knowledge base files uploaded successfully!");
            }
        } catch (e) {
            console.error(e);
        } finally {
            set({ uploading: false });
        }
    },
    handleAddLink: async (link: string) => {
        const { chatbot } = get();
        if (!link || !chatbot?.id) return;
        set({ uploading: true });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/link`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url: link }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ chatbot: data.chatbot });
                await get().fetchDocuments(chatbot.id);
                toast.success("Link added to knowledge base successfully!");
            } else {
                const error = await res.json();
                toast.error(error.error || "Failed to add link");
            }
        } catch (e) {
            console.error(e);
            toast.error("An error occurred while adding the link");
        } finally {
            set({ uploading: false });
        }
    },

    handleDeleteDocument: async (docId) => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/documents/${docId}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                get().fetchDocuments(chatbot.id);
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to delete document');
            }
        } catch (e) {
            console.error("Error deleting document:", e);
            toast.error('Failed to delete document');
        }
    },

    handleUpdateDocumentPublicStatus: async (docId: string, isPublicArticle: boolean) => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/documents/${docId}/public`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ isPublicArticle }),
                credentials: 'include',
            });
            if (res.ok) {
                toast.success(`Document marked as ${isPublicArticle ? 'public' : 'internal'}`);
                await get().fetchDocuments(chatbot.id);
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to update document status');
            }
        } catch (e) {
            console.error("Error updating document public status:", e);
            toast.error('Failed to update document status');
        }
    },

    handleCopyEmbedCode: () => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        const scriptCode = `<script>
  window.ragchatConfig = {
    chatbotId: "${chatbot.id}",
    apiHost: "${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}"
  };
</script>
<script src="${process.env.NEXT_PUBLIC_WIDGET_URL || 'http://localhost:5173/widget.js'}" async></script>`;
        navigator.clipboard.writeText(scriptCode);
        set({ embedCodeCopied: true });
        setTimeout(() => set({ embedCodeCopied: false }), 2000);
    },

    // Organization Actions
    fetchOrgsData: async () => {
        const { chatbot } = get();
        set({ loadingOrgs: true, orgError: null });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const orgsRes = await fetch(`${apiUrl}/api/organizations`, {
                credentials: 'include',
            });
            if (orgsRes.ok) {
                const orgsData = await orgsRes.json();
                set({ organizations: orgsData.organizations || [] });
            }

            if (chatbot?.organizationId) {
                const membersRes = await fetch(`${apiUrl}/api/organizations/${chatbot.organizationId}/members`, {
                    credentials: 'include',
                });
                if (membersRes.ok) {
                    const membersData = await membersRes.json();
                    set({ orgMembers: membersData.members || [] });
                }
            }
        } catch (e) {
            console.error(e);
        } finally {
            set({ loadingOrgs: false });
        }
    },

    handleLinkOrganization: async (orgId) => {
        const { chatbot } = get();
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
                set({ chatbot: data.chatbot });
                toast.success("Linked organization changed successfully!");
                await get().fetchOrgsData();
            }
        } catch (e) {
            console.error(e);
        }
    },

    handleCreateOrganization: async (e) => {
        if (e) e.preventDefault();
        const { createOrgName, creatingOrg } = get();
        if (!createOrgName.trim() || creatingOrg) return;

        set({ creatingOrg: true, orgError: null });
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
                set({ createOrgName: '' });
                await get().handleLinkOrganization(data.organization.id);
            } else {
                set({ orgError: data.error || 'Failed to create organization' });
            }
        } catch (e) {
            console.error(e);
            set({ orgError: 'An unexpected error occurred' });
        } finally {
            set({ creatingOrg: false });
        }
    },

    handleJoinOrganization: async (e) => {
        if (e) e.preventDefault();
        const { joinOrgCode, joiningOrg } = get();
        if (!joinOrgCode.trim() || joiningOrg) return;

        set({ joiningOrg: true, orgError: null });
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
                set({ joinOrgCode: '' });
                await get().handleLinkOrganization(data.organization.id);
            } else {
                set({ orgError: data.error || 'Failed to join organization' });
            }
        } catch (e) {
            console.error(e);
            set({ orgError: 'An unexpected error occurred' });
        } finally {
            set({ joiningOrg: false });
        }
    },

    handleDeleteOrganization: async (orgId: string) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/organizations/${orgId}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                toast.success("Organization deleted successfully");
                await get().fetchOrgsData();
                const { chatbot } = get();
                if (chatbot?.organizationId === orgId) {
                     await get().handleLinkOrganization(null); // Unlink if currently active
                }
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to delete organization');
            }
        } catch (e) {
            console.error(e);
            toast.error('An unexpected error occurred');
        }
    },

    // Inbox Actions
    fetchInboxConversations: async () => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/conversations`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ inboxConversations: data.conversations || [] });
            }
        } catch (e) {
            console.error(e);
        }
    },

    fetchInboxMessages: async () => {
        const { inboxCurrentConvId } = get();
        if (!inboxCurrentConvId) {
            set({ inboxMessages: [] });
            return;
        }
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${inboxCurrentConvId}/messages`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ inboxMessages: data.messages || [] });
            }
        } catch (e) {
            console.error(e);
        }
    },

    handleSendInboxReply: async (e) => {
        if (e) e.preventDefault();
        const { inboxInput, inboxCurrentConvId, inboxSending, chatbot } = get();
        if (!inboxInput.trim() || !inboxCurrentConvId || inboxSending || !chatbot?.id) return;

        set({ inboxSending: true });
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
                set((state) => ({ 
                    inboxMessages: [...state.inboxMessages, data.message],
                    inboxInput: '' 
                }));
                
                await get().fetchInboxConversations();
            }
        } catch (e) {
            console.error(e);
        } finally {
            set({ inboxSending: false });
        }
    },

    handleAssignInboxConversation: async (userId) => {
        const { inboxCurrentConvId, chatbot } = get();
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
                await get().fetchInboxConversations();
            }
        } catch (e) {
            console.error(e);
        }
    },

    handleToggleInboxMode: async (currentMode) => {
        const { inboxCurrentConvId, chatbot } = get();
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
                await get().fetchInboxConversations();
            }
        } catch (e) {
            console.error(e);
        }
    },

    handleToggleInboxStatus: async (currentStatus) => {
        const { inboxCurrentConvId, chatbot } = get();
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
                await get().fetchInboxConversations();
            }
        } catch (e) {
            console.error(e);
        }
    },

    handleUpdateConversation: async (id, updates) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set((state) => ({
                    inboxConversations: state.inboxConversations.map((c: any) => 
                        c.id === id ? { ...c, ...data.conversation } : c
                    )
                }));
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to update conversation");
        }
    },

    handleDeleteInboxConversation: async (conversationId) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/conversations/${conversationId}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                toast.success("Conversation deleted successfully");
                if (get().inboxCurrentConvId === conversationId) {
                    set({ inboxCurrentConvId: null });
                }
                set((state) => ({
                    inboxConversations: state.inboxConversations.filter(c => c.id !== conversationId)
                }));
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to delete conversation');
            }
        } catch (e) {
            console.error(e);
            toast.error('Failed to delete conversation');
        }
    },

    fetchTickets: async () => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        set({ loadingTickets: true });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/tickets`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ tickets: data.tickets || [] });
            }
        } catch (e) {
            console.error("Error fetching tickets:", e);
        } finally {
            set({ loadingTickets: false });
        }
    },

    handleCreateTicket: async (payload) => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...payload, chatbotId: chatbot.id }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                toast.success("Ticket created successfully!");
                await get().fetchTickets();
                if (payload.conversationId) {
                    await get().fetchInboxConversations();
                }
                return data.ticket;
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to create ticket");
            }
        } catch (e) {
            console.error("Error creating ticket:", e);
            toast.error("Failed to create ticket");
        }
    },

    handleUpdateTicket: async (id, updates) => {
        const previousTickets = get().tickets;
        set((state) => ({
            tickets: state.tickets.map((t) => (t.id === id ? { ...t, ...updates } : t))
        }));

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/tickets/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set((state) => ({
                    tickets: state.tickets.map((t) => (t.id === id ? data.ticket : t))
                }));
                await get().fetchInboxConversations();
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to update ticket");
                set({ tickets: previousTickets });
            }
        } catch (e) {
            console.error("Error updating ticket:", e);
            toast.error("Failed to update ticket");
            set({ tickets: previousTickets });
        }
    },

    handleDeleteTicket: async (id) => {
        const previousTickets = get().tickets;
        set((state) => ({
            tickets: state.tickets.filter((t) => t.id !== id)
        }));

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/tickets/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                toast.success("Ticket deleted successfully");
                await get().fetchInboxConversations();
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to delete ticket");
                set({ tickets: previousTickets });
            }
        } catch (e) {
            console.error("Error deleting ticket:", e);
            toast.error("Failed to delete ticket");
            set({ tickets: previousTickets });
        }
    },

    fetchBookings: async () => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        set({ loadingBookings: true });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/chatbots/${chatbot.id}/bookings`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ 
                    bookings: data.bookings || [],
                    availabilities: data.availabilities || []
                });
            }
        } catch (e) {
            console.error("Error fetching bookings:", e);
        } finally {
            set({ loadingBookings: false });
        }
    },

    importGoogleCalendar: async (events) => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        set({ loadingBookings: true });
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/bookings/google-sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chatbotId: chatbot.id, events }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ bookings: data.bookings || [] });
                toast.success("Google Calendar slots synchronized successfully!");
            } else {
                toast.error("Failed to synchronize Google Calendar slots.");
            }
        } catch (e) {
            console.error(e);
            toast.error("An error occurred during synchronization.");
        } finally {
            set({ loadingBookings: false });
        }
    },

    handleCreateBooking: async (payload) => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...payload, chatbotId: chatbot.id }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                toast.success("Booking created successfully!");
                await get().fetchBookings();
                if (payload.conversationId) {
                    await get().fetchInboxConversations();
                }
                return data.booking;
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to create booking");
            }
        } catch (e) {
            console.error("Error creating booking:", e);
            toast.error("Failed to create booking");
        }
    },

    handleUpdateBooking: async (id, updates) => {
        const previousBookings = get().bookings;
        set((state) => ({
            bookings: state.bookings.map((b) => (b.id === id ? { ...b, ...updates } : b))
        }));

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/bookings/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set((state) => ({
                    bookings: state.bookings.map((b) => (b.id === id ? data.booking : b))
                }));
                await get().fetchInboxConversations();
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to update booking");
                set({ bookings: previousBookings });
            }
        } catch (e) {
            console.error("Error updating booking:", e);
            toast.error("Failed to update booking");
            set({ bookings: previousBookings });
        }
    },

    handleDeleteBooking: async (id) => {
        const previousBookings = get().bookings;
        set((state) => ({
            bookings: state.bookings.filter((b) => b.id !== id)
        }));

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/bookings/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                toast.success("Booking deleted successfully");
                await get().fetchBookings();
                await get().fetchInboxConversations();
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to delete booking");
                set({ bookings: previousBookings });
            }
        } catch (e) {
            console.error("Error deleting booking:", e);
            toast.error("Failed to delete booking");
            set({ bookings: previousBookings });
        }
    },

    handleSaveAvailability: async (slots) => {
        const { chatbot } = get();
        if (!chatbot?.id) return;
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/bookings/availability`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chatbotId: chatbot.id, slots }),
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                set({ availabilities: data.availabilities || [] });
                toast.success("Availability schedule saved!");
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to save availability");
            }
        } catch (e) {
            console.error("Error saving availability:", e);
            toast.error("Failed to save availability");
        }
    },

    handleUpdateOrganizationName: async (orgId, name) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/organizations/${orgId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name }),
                credentials: 'include',
            });
            if (res.ok) {
                toast.success("Organization name updated successfully!");
                await get().fetchOrgsData();
                const { chatbot } = get();
                if (chatbot && chatbot.organizationId === orgId) {
                    set({
                        chatbot: {
                            ...chatbot,
                            organization: {
                                ...chatbot.organization,
                                name
                            }
                        }
                    });
                }
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to update organization name");
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to update organization name");
        }
    },

    handleMockInviteMember: async (orgId, email) => {
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/organizations/${orgId}/mock-invite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
                credentials: 'include',
            });
            const data = await res.json();
            if (res.ok) {
                toast.success(data.message || `Mock invitation email sent to ${email}!`);
                await get().fetchOrgsData();
            } else {
                toast.error(data.error || "Failed to invite teammate");
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to invite teammate");
        }
    }
}));
