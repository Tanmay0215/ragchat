import { db } from '../db';
import * as schema from '../db/schema';
import { eq, asc, and, inArray, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { processDocument, processLink } from '../services/rag';


export const getChatbots = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

        let chatbots;
        if (req.user.organizationId) {
            chatbots = await db.query.chatbot.findMany({
                where: eq(schema.chatbot.organizationId, req.user.organizationId),
                with: { organization: true }
            });
        } else {
            chatbots = await db.query.chatbot.findMany({
                where: eq(schema.chatbot.userId, req.user.id),
                with: { organization: true }
            });
        }

        const chatbotsWithUsage = await Promise.all(chatbots.map(async (bot) => {
            const usageResult = await db.select({ count: sql<number>`count(*)` })
                .from(schema.message)
                .where(and(
                    eq(schema.message.chatbotId, bot.id),
                    eq(schema.message.role, 'model')
                ));
            return {
                ...bot,
                messageUsage: Number(usageResult[0]?.count || 0)
            };
        }));

        res.json({ chatbots: chatbotsWithUsage });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to fetch chatbots' });
    }
};

export const getChatbotById = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        
        const { id } = req.params;
        const chatbot = await db.query.chatbot.findFirst({
            where: eq(schema.chatbot.id, id as string),
            with: {
                organization: true
            }
        });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });
        
        // Verify chatbot belongs to user OR organization user is part of
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership) hasAccess = true;
        }

        if (!hasAccess) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const usageResult = await db.select({ count: sql<number>`count(*)` })
            .from(schema.message)
            .where(and(
                eq(schema.message.chatbotId, chatbot.id),
                eq(schema.message.role, 'model')
            ));
        const chatbotWithUsage = {
            ...chatbot,
            messageUsage: Number(usageResult[0]?.count || 0)
        };
        
        res.json({ chatbot: chatbotWithUsage });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to fetch chatbot' });
    }
};

export const updateChatbot = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        
        const { id } = req.params;
        const { name, welcomeMessage, suggestedQuestions, teaserEnabled, teaserTitle, teaserSubtitle } = req.body;

        // Verify chatbot belongs to user
        const existingChatbot = await db.query.chatbot.findFirst({
            where: eq(schema.chatbot.id, id as string)
        });
        if (!existingChatbot) return res.status(404).json({ error: 'Chatbot not found' });
        
        // Verify permissions
        let hasAccess = existingChatbot.userId === req.user.id;
        if (!hasAccess && existingChatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, existingChatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && (membership.role === 'owner' || membership.role === 'admin')) {
                hasAccess = true;
            }
        }

        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

        const updateData: any = { updatedAt: new Date() };
        if (name !== undefined) updateData.name = name;
        if (welcomeMessage !== undefined) updateData.welcomeMessage = welcomeMessage;
        if (suggestedQuestions !== undefined) updateData.suggestedQuestions = suggestedQuestions;
        if (teaserEnabled !== undefined) updateData.teaserEnabled = teaserEnabled;
        if (teaserTitle !== undefined) updateData.teaserTitle = teaserTitle;
        if (teaserSubtitle !== undefined) updateData.teaserSubtitle = teaserSubtitle;

        await db.update(schema.chatbot)
            .set(updateData)
            .where(eq(schema.chatbot.id, id as string));

        const chatbot = await db.query.chatbot.findFirst({
            where: eq(schema.chatbot.id, id as string),
            with: {
                organization: true
            }
        });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

        const usageResult = await db.select({ count: sql<number>`count(*)` })
            .from(schema.message)
            .where(and(
                eq(schema.message.chatbotId, chatbot.id),
                eq(schema.message.role, 'model')
            ));
        const chatbotWithUsage = {
            ...chatbot,
            messageUsage: Number(usageResult[0]?.count || 0)
        };

        res.json({ success: true, chatbot: chatbotWithUsage });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to update chatbot' });
    }
};

export const deleteChatbot = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        
        const { id } = req.params;
        
        // Verify permissions
        const chatbot = await db.query.chatbot.findFirst({ where: eq(schema.chatbot.id, id as string) });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });
        
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && membership.role === 'owner') {
                hasAccess = true;
            }
        }

        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });
        
        // Delete messages first
        await db.delete(schema.message).where(eq(schema.message.chatbotId, id as string));
        // Delete conversations
        await db.delete(schema.conversation).where(eq(schema.conversation.chatbotId, id as string));

        await db.delete(schema.chatbot).where(eq(schema.chatbot.id, id as string));

        res.json({ success: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to delete chatbot' });
    }
};

export const uploadLogo = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { name, orgName, orgInviteCode, link, starterTemplates } = req.body;
    const files = req.files as Express.Multer.File[];

    let orgId: string | null = null;

    if (orgName && orgName.trim()) {
      // Create new organization and add user as owner
      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const [org] = await db.insert(schema.organization).values({
        name: orgName.trim(),
        inviteCode,
      }).returning();

      await db.insert(schema.organizationMember).values({
        organizationId: org.id,
        userId: req.user.id,
        role: 'owner',
      });

      await db.update(schema.user)
        .set({ organizationId: org.id, updatedAt: new Date() })
        .where(eq(schema.user.id, req.user.id));

      orgId = org.id;
    } else if (orgInviteCode && orgInviteCode.trim()) {
      // Join existing organization as agent
      const org = await db.query.organization.findFirst({
        where: eq(schema.organization.inviteCode, orgInviteCode.trim().toUpperCase())
      });

      if (!org) {
        return res.status(404).json({ error: 'Organization not found. Check the invite code.' });
      }

      const existingMember = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, org.id),
          eq(schema.organizationMember.userId, req.user.id)
        )
      });

      if (!existingMember) {
        await db.insert(schema.organizationMember).values({
          organizationId: org.id,
          userId: req.user.id,
          role: 'agent',
        });
      }

      await db.update(schema.user)
        .set({ organizationId: org.id, updatedAt: new Date() })
        .where(eq(schema.user.id, req.user.id));

      orgId = org.id;
    }

    // 1. Create chatbot record
    const [newChatbot] = await db.insert(schema.chatbot).values({
        name: name || 'My Support Bot',
        userId: req.user.id,
        organizationId: orgId
    }).returning();

    // 2. Process files through RAG pipeline (parse → chunk → embed → store)
    if (files && files.length > 0) {
      for (const file of files) {
        await processDocument(newChatbot.id, file.path, file.mimetype, file.originalname || file.filename);
        
        // Cleanup local file
        try {
          fs.unlinkSync(file.path);
        } catch (e) {
          console.error("Error deleting file", e);
        }
      }
    }

    // 3. Process link if provided
    if (link) {
      await processLink(newChatbot.id, link);
    }

    // 4. Process selected starter templates (FAQ, SLA, Privacy Summary)
    let templatesArray: string[] = [];
    if (starterTemplates) {
      try {
        templatesArray = typeof starterTemplates === 'string' 
          ? JSON.parse(starterTemplates) 
          : starterTemplates;
      } catch (e) {
        console.error("Error parsing starterTemplates:", e);
      }
    }

    if (templatesArray && Array.isArray(templatesArray)) {
      for (const templateId of templatesArray) {
        let content = '';
        let fileName = '';
        
        if (templateId === 'faq') {
          fileName = 'Starter_Support_FAQ.txt';
          content = `Frequently Asked Questions (FAQ)

Q: What is your refund policy?
A: We offer a full 100% refund within 30 days of purchase for any reason. Contact our support team to request a refund.

Q: How can I reset my password?
A: Click "Forgot Password" on the login screen, enter your email, and follow the link sent to you to set a new password.

Q: What are your support hours?
A: Our support team is available 24/7/365 via our interactive live chat widget and via email at support@company.com.

Q: Do you offer a free trial?
A: Yes! We provide a 14-day premium free trial on all plans. No credit card is required to sign up.`;
        } else if (templateId === 'sla') {
          fileName = 'Standard_Customer_SLA.txt';
          content = `Service Level Agreement (SLA) Policy

1. Response Times
Our customer success team guarantees the following response windows:
- Priority 1 (System Down / Critical): Under 1 hour response, 24/7.
- Priority 2 (Major Functional issues): Under 4 hours response, 24/7.
- Priority 3 (General inquiries / Billing): Under 12 hours response.

2. Uptime Guarantee
We target a 99.9% monthly uptime SLA. Service credits are issued if uptime drops below 99.9%.

3. Maintenance
Scheduled maintenance is run on Sunday mornings between 00:00 and 04:00 UTC with a minimum 48-hour notice.`;
        } else if (templateId === 'privacy') {
          fileName = 'Privacy_and_Data_Security.txt';
          content = `Privacy and Data Security Guidelines

1. Data Collection
We collect account information (email, name) and chat transcripts solely to provide interactive customer support and improve response accuracy.

2. Data Security
All database records, documents, and transcripts are encrypted in transit via SSL/TLS and at rest using AES-256 standard encryption.

3. Third-party Sharing
We do not sell, rent, or lease your custom chat transcripts or corporate knowledge base to any third-party advertisers. All data processed via our Gemini models is strictly kept in private namespaces.`;
        }

        if (content && fileName) {
          if (!fs.existsSync('uploads')) {
            fs.mkdirSync('uploads');
          }
          const tempPath = `uploads/temp-${templateId}-${Date.now()}.txt`;
          fs.writeFileSync(tempPath, content, 'utf-8');
          
          try {
            await processDocument(newChatbot.id, tempPath, 'text/plain', fileName);
          } catch (err) {
            console.error(`Failed to process template ${templateId}:`, err);
          } finally {
            try {
              if (fs.existsSync(tempPath)) {
                fs.unlinkSync(tempPath);
              }
            } catch (e) {
              console.error("Error unlinking temp template file:", e);
            }
          }
        }
      }
    }

    const chatbot = await db.query.chatbot.findFirst({
        where: eq(schema.chatbot.id, newChatbot.id),
        with: { organization: true }
    });
    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found after upload' });

    const usageResult = await db.select({ count: sql<number>`count(*)` })
        .from(schema.message)
        .where(and(
            eq(schema.message.chatbotId, chatbot.id),
            eq(schema.message.role, 'model')
        ));
    const chatbotWithUsage = {
        ...chatbot,
        messageUsage: Number(usageResult[0]?.count || 0)
    };

    res.json({ success: true, chatbot: chatbotWithUsage });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Upload failed' });
  }
};

export const getChatbotAnalytics = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    const { id } = req.params;
    
    // Verify chatbot belongs to user
    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id as string)
    });
    
    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

    let hasAccess = chatbot.userId === req.user.id;
    if (!hasAccess && chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, chatbot.organizationId),
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    // Get all messages
    const allMessages = await db.query.message.findMany({
      where: eq(schema.message.chatbotId, id as string),
      columns: {
        tokensUsed: true,
        createdAt: true,
        role: true
      },
      orderBy: [asc(schema.message.createdAt)]
    });

    // Get messages with token usage for token analytics
    const messagesWithTokens = allMessages.filter(msg => msg.tokensUsed !== null);

    // Get conversations
    const conversationsData = await db.query.conversation.findMany({
      where: eq(schema.conversation.chatbotId, id as string),
      columns: {
        id: true,
        createdAt: true,
        updatedAt: true,
      },
      with: {
        messages: {
            columns: { id: true }
        }
      }
    });

    const conversations = conversationsData.map(c => ({
        ...c,
        _count: { messages: c.messages.length }
    }));

    // Calculate daily token usage
    const dailyUsage: Record<string, number> = {};
    messagesWithTokens.forEach(msg => {
      if (msg.tokensUsed) {
        const date = new Date(msg.createdAt).toISOString().split('T')[0];
        dailyUsage[date] = (dailyUsage[date] || 0) + msg.tokensUsed;
      }
    });

    // Convert to array format for chart
    const tokenUsageData = Object.entries(dailyUsage).map(([date, tokens]) => ({
      time: date,
      value: tokens
    })).sort((a, b) => a.time.localeCompare(b.time));

    // Calculate statistics
    const totalTokens = messagesWithTokens.reduce((sum, msg) => sum + (msg.tokensUsed || 0), 0);
    const totalMessages = allMessages.length;
    const totalConversations = conversations.length;
    const userMessages = allMessages.filter(msg => msg.role === 'user').length;
    const modelMessages = allMessages.filter(msg => msg.role === 'model').length;
    const avgTokensPerMessage = messagesWithTokens.length > 0 
      ? Math.round(totalTokens / messagesWithTokens.length) 
      : 0;
    const avgMessagesPerConversation = totalConversations > 0
      ? Math.round(totalMessages / totalConversations)
      : 0;

    // Get last activity (most recent message or conversation update)
    const lastMessage = allMessages[allMessages.length - 1];
    const lastConversation = conversations.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )[0];
    
    let lastActivity: string | null = null;
    if (lastMessage && lastConversation) {
      const messageTime = new Date(lastMessage.createdAt).getTime();
      const conversationTime = new Date(lastConversation.updatedAt).getTime();
      lastActivity = messageTime > conversationTime 
        ? lastMessage.createdAt.toISOString()
        : lastConversation.updatedAt.toISOString();
    } else if (lastMessage) {
      lastActivity = lastMessage.createdAt.toISOString();
    } else if (lastConversation) {
      lastActivity = lastConversation.updatedAt.toISOString();
    }

    // Calculate daily messages count
    const dailyMessages: Record<string, number> = {};
    allMessages.forEach(msg => {
      const date = new Date(msg.createdAt).toISOString().split('T')[0];
      dailyMessages[date] = (dailyMessages[date] || 0) + 1;
    });
    const messageUsageData = Object.entries(dailyMessages).map(([date, count]) => ({
      time: date,
      value: count
    })).sort((a, b) => a.time.localeCompare(b.time));

    // Calculate daily conversations count
    const dailyConversations: Record<string, number> = {};
    conversations.forEach(c => {
      const date = new Date(c.createdAt).toISOString().split('T')[0];
      dailyConversations[date] = (dailyConversations[date] || 0) + 1;
    });
    const conversationUsageData = Object.entries(dailyConversations).map(([date, count]) => ({
      time: date,
      value: count
    })).sort((a, b) => a.time.localeCompare(b.time));

    res.json({ 
      tokenUsageData,
      messageUsageData,
      conversationUsageData,
      totalTokens,
      totalMessages,
      totalConversations,
      userMessages,
      modelMessages,
      avgTokensPerMessage,
      avgMessagesPerConversation,
      lastActivity,
      messageCount: messagesWithTokens.length // messages with token tracking
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};