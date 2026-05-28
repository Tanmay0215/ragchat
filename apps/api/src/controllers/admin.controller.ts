import { db } from '../db';
import * as schema from '../db/schema';
import { asc } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || 'tanmaygupta.0215@gmail.com';

function groupByDay(items: { createdAt: Date }[]): Record<string, number> {
    const counts: Record<string, number> = {};
    items.forEach(item => {
        const day = new Date(item.createdAt).toISOString().split('T')[0];
        counts[day] = (counts[day] || 0) + 1;
    });
    return counts;
}

function last30DaysSeries(dailyMap: Record<string, number>): Array<{ date: string; count: number }> {
    const result: Array<{ date: string; count: number }> = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        result.push({ date: key, count: dailyMap[key] || 0 });
    }
    return result;
}

export const getAdminStats = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        if (req.user.email !== SUPER_ADMIN_EMAIL) {
            return res.status(403).json({ error: 'Forbidden: superadmin only' });
        }

        const [
            allUsers,
            allOrgs,
            allOrgMembers,
            allChatbots,
            allConversations,
            allMessages,
            allTickets,
            allBookings,
            allDocuments,
            allDemoRequests,
        ] = await Promise.all([
            db.query.user.findMany({ columns: { id: true, email: true, name: true, createdAt: true } }),
            db.query.organization.findMany({ columns: { id: true, name: true, createdAt: true } }),
            db.query.organizationMember.findMany({ columns: { id: true, organizationId: true, role: true, userId: true } }),
            db.query.chatbot.findMany({ columns: { id: true, name: true, userId: true, organizationId: true, createdAt: true } }),
            db.query.conversation.findMany({
                columns: { id: true, status: true, mode: true, isBookmarked: true, createdAt: true, chatbotId: true },
                orderBy: [asc(schema.conversation.createdAt)]
            }),
            db.query.message.findMany({
                columns: { id: true, role: true, tokensUsed: true, createdAt: true },
                orderBy: [asc(schema.message.createdAt)]
            }),
            db.query.ticket.findMany({ columns: { id: true, status: true, priority: true, createdAt: true } }),
            db.query.booking.findMany({ columns: { id: true, status: true, isGoogleEvent: true, createdAt: true } }),
            db.query.document.findMany({ columns: { id: true, status: true, chunkCount: true, mimeType: true, isPublicArticle: true, createdAt: true } }),
            db.query.demoRequest.findMany({ columns: { id: true, status: true, companySize: true, createdAt: true } }),
        ]);

        // Users
        const userGrowth = last30DaysSeries(groupByDay(allUsers));

        // Conversations
        const convGrowth = last30DaysSeries(groupByDay(allConversations));
        const openConvs = allConversations.filter(c => c.status === 'open').length;
        const closedConvs = allConversations.filter(c => c.status === 'closed').length;
        const aiConvs = allConversations.filter(c => c.mode === 'ai').length;
        const humanConvs = allConversations.filter(c => c.mode === 'human').length;

        // Messages
        const msgGrowth = last30DaysSeries(groupByDay(allMessages));
        const userMsgs = allMessages.filter(m => m.role === 'user').length;
        const modelMsgs = allMessages.filter(m => m.role === 'model').length;
        const agentMsgs = allMessages.filter(m => m.role === 'agent').length;
        const totalTokens = allMessages.reduce((s, m) => s + (m.tokensUsed || 0), 0);

        const tokensByDay: Record<string, number> = {};
        allMessages.forEach(m => {
            if (m.tokensUsed) {
                const day = new Date(m.createdAt).toISOString().split('T')[0];
                tokensByDay[day] = (tokensByDay[day] || 0) + m.tokensUsed;
            }
        });
        const tokenGrowth = last30DaysSeries(tokensByDay);

        // Tickets
        const ticketTodo = allTickets.filter(t => t.status === 'todo').length;
        const ticketInProgress = allTickets.filter(t => t.status === 'in_progress').length;
        const ticketDone = allTickets.filter(t => t.status === 'done').length;
        const ticketLow = allTickets.filter(t => t.priority === 'low').length;
        const ticketMedium = allTickets.filter(t => t.priority === 'medium').length;
        const ticketHigh = allTickets.filter(t => t.priority === 'high').length;

        // Bookings
        const bookingPending = allBookings.filter(b => b.status === 'pending').length;
        const bookingConfirmed = allBookings.filter(b => b.status === 'confirmed').length;
        const bookingCancelled = allBookings.filter(b => b.status === 'cancelled').length;
        const bookingCompleted = allBookings.filter(b => b.status === 'completed').length;
        const bookingGoogleBusy = allBookings.filter(b => b.status === 'google_busy').length;
        const bookingGrowth = last30DaysSeries(groupByDay(allBookings));

        // Documents
        const docReady = allDocuments.filter(d => d.status === 'ready').length;
        const docProcessing = allDocuments.filter(d => d.status === 'processing').length;
        const docError = allDocuments.filter(d => d.status === 'error').length;
        const totalChunks = allDocuments.reduce((s, d) => s + (d.chunkCount || 0), 0);
        const docPublic = allDocuments.filter(d => d.isPublicArticle).length;

        // Demo Requests
        const demoNew = allDemoRequests.filter(d => d.status === 'new').length;
        const demoContacted = allDemoRequests.filter(d => d.status === 'contacted').length;
        const demoDone = allDemoRequests.filter(d => d.status === 'done').length;

        // Top chatbots by conversations
        const convsByChatbot: Record<string, number> = {};
        allConversations.forEach(c => { convsByChatbot[c.chatbotId] = (convsByChatbot[c.chatbotId] || 0) + 1; });
        const topChatbots = allChatbots
            .map(cb => ({ name: cb.name, conversations: convsByChatbot[cb.id] || 0 }))
            .sort((a, b) => b.conversations - a.conversations)
            .slice(0, 10);

        // Org roles
        const roleOwner = allOrgMembers.filter(m => m.role === 'owner').length;
        const roleAdmin = allOrgMembers.filter(m => m.role === 'admin').length;
        const roleAgent = allOrgMembers.filter(m => m.role === 'agent').length;

        const estimatedCostUSD = totalTokens * (0.15 / 1_000_000);

        res.json({
            overview: {
                totalUsers: allUsers.length,
                totalOrganizations: allOrgs.length,
                totalChatbots: allChatbots.length,
                totalConversations: allConversations.length,
                totalMessages: allMessages.length,
                totalTokens,
                estimatedCostUSD,
                totalTickets: allTickets.length,
                totalBookings: allBookings.length,
                totalDocuments: allDocuments.length,
                totalChunks,
                totalDemoRequests: allDemoRequests.length,
            },
            users: { growth: userGrowth },
            conversations: {
                growth: convGrowth,
                byStatus: { open: openConvs, closed: closedConvs },
                byMode: { ai: aiConvs, human: humanConvs },
            },
            messages: {
                growth: msgGrowth,
                byRole: { user: userMsgs, model: modelMsgs, agent: agentMsgs },
                tokenGrowth,
            },
            tickets: {
                byStatus: { todo: ticketTodo, inProgress: ticketInProgress, done: ticketDone },
                byPriority: { low: ticketLow, medium: ticketMedium, high: ticketHigh },
            },
            bookings: {
                growth: bookingGrowth,
                byStatus: {
                    pending: bookingPending,
                    confirmed: bookingConfirmed,
                    cancelled: bookingCancelled,
                    completed: bookingCompleted,
                    googleBusy: bookingGoogleBusy,
                },
            },
            documents: {
                byStatus: { ready: docReady, processing: docProcessing, error: docError },
                totalChunks,
                publicCount: docPublic,
            },
            demoRequests: {
                byStatus: { new: demoNew, contacted: demoContacted, done: demoDone },
            },
            chatbots: { topByConversations: topChatbots },
            organizations: { roleDistribution: { owner: roleOwner, admin: roleAdmin, agent: roleAgent } },
        });
    } catch (e) {
        console.error('Admin stats error:', e);
        res.status(500).json({ error: 'Failed to fetch admin stats' });
    }
};
