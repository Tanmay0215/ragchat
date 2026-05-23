import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from '../services/gemini';
import { processDocument, retrieveContext, processLink } from '../services/rag';


export const getChatbots = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

        const chatbots = await db.query.chatbot.findMany({
            where: eq(schema.chatbot.userId, req.user.id),
            with: {
                organization: true
            }
        });
        res.json({ chatbots });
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
        
        res.json({ chatbot });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to fetch chatbot' });
    }
};

export const updateChatbot = async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        
        const { id } = req.params;
        const { name, welcomeMessage, suggestedQuestions } = req.body;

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

        await db.update(schema.chatbot)
            .set(updateData)
            .where(eq(schema.chatbot.id, id as string));

        const chatbot = await db.query.chatbot.findFirst({
            where: eq(schema.chatbot.id, id as string),
            with: {
                organization: true
            }
        });

        res.json({ success: true, chatbot });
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
    
    const { name, organizationId, link } = req.body; 
    const files = req.files as Express.Multer.File[];

    if ((!files || files.length === 0) && !link) {
      return res.status(400).json({ error: 'No file or link provided' });
    }

    // If providing organizationId, verify user is in that organization
    if (organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, organizationId),
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (!membership) {
        return res.status(403).json({ error: 'Forbidden: You are not a member of this organization' });
      }
    }

    // 1. Create chatbot record
    const [newChatbot] = await db.insert(schema.chatbot).values({
        name: name || 'My Support Bot',
        userId: req.user.id,
        organizationId: organizationId || null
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

    const chatbot = await db.query.chatbot.findFirst({
        where: eq(schema.chatbot.id, newChatbot.id),
        with: { organization: true }
    });

    res.json({ success: true, chatbot });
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

    res.json({ 
      tokenUsageData,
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