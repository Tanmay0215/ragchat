import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from '../services/gemini';
import { processDocument, retrieveContext, processLink } from '../services/rag';


export const getConversations = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    const { id } = req.params;
    
    // Verify permissions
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

    const conversationsData = await db.query.conversation.findMany({
      where: eq(schema.conversation.chatbotId, id as string),
      orderBy: [desc(schema.conversation.updatedAt)],
      with: {
        messages: {
            columns: { id: true }
        },
        assignedTo: {
            columns: { id: true, name: true, email: true }
        },
        tickets: true
      }
    });
    
    const conversations = conversationsData.map(c => ({
        ...c,
        _count: { messages: c.messages.length }
    }));

    res.json({ conversations });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
};

export const getConversationMessages = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    const { id } = req.params;
    
    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id as string),
      with: { chatbot: true, tickets: true }
    });
    
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Verify permissions
    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId),
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    const messages = await db.query.message.findMany({
      where: eq(schema.message.conversationId, id as string),
      orderBy: [asc(schema.message.createdAt)],
    });

    res.json({ messages, conversation });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

export const createConversation = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    const { id } = req.params;
    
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

    const [conversation] = await db.insert(schema.conversation).values({
        chatbotId: chatbot.id,
        title: null,
        status: 'open',
        mode: 'ai'
    }).returning();

    res.json({ conversation });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
};

export const deleteConversation = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    const { id } = req.params;
    
    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id as string),
      with: { chatbot: true }
    });
    
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Verify permissions
    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId),
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    await db.delete(schema.conversation).where(eq(schema.conversation.id, id as string));

    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
};

export const updateConversation = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { title, isBookmarked } = req.body;

    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id),
      with: { chatbot: true }
    });

    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId),
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }
    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    const updates: any = { updatedAt: new Date() };
    if (title !== undefined) updates.title = title;
    if (isBookmarked !== undefined) updates.isBookmarked = isBookmarked;

    const [updatedConversation] = await db.update(schema.conversation)
      .set(updates)
      .where(eq(schema.conversation.id, id))
      .returning();

    const fullConversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id),
      with: {
        messages: {
            columns: { id: true }
        },
        assignedTo: {
            columns: { id: true, name: true, email: true }
        },
        tickets: true
      }
    });

    res.json({ success: true, conversation: fullConversation });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update conversation' });
  }
};

export const assignConversation = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { assignedToId } = req.body; // user ID to assign, or null to unassign

    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id),
      with: { chatbot: true }
    });

    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Verify permissions: chatbot owner or organization member
    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId), 
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    // Update conversation: assign and automatically switch mode to human if assigned
    const [updated] = await db.update(schema.conversation)
      .set({ 
        assignedToId: assignedToId || null,
        mode: assignedToId ? 'human' : conversation.mode,
        updatedAt: new Date() 
      })
      .where(eq(schema.conversation.id, id))
      .returning();

    res.json({ success: true, conversation: updated });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to assign conversation' });
  }
};

export const updateConversationMode = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { mode } = req.body; // 'ai' or 'human'

    if (mode !== 'ai' && mode !== 'human') {
      return res.status(400).json({ error: 'Invalid mode' });
    }

    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id),
      with: { chatbot: true }
    });

    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Verify permissions
    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId), 
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    const [updated] = await db.update(schema.conversation)
      .set({ mode, updatedAt: new Date() })
      .where(eq(schema.conversation.id, id))
      .returning();

    res.json({ success: true, conversation: updated });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update conversation mode' });
  }
};

export const updateConversationStatus = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { status } = req.body; // 'open' or 'closed'

    if (status !== 'open' && status !== 'closed') {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id),
      with: { chatbot: true }
    });

    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Verify permissions
    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId), 
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    const [updated] = await db.update(schema.conversation)
      .set({ status, updatedAt: new Date() })
      .where(eq(schema.conversation.id, id))
      .returning();

    res.json({ success: true, conversation: updated });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update conversation status' });
  }
};

export const sendAgentMessage = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id),
      with: { chatbot: true }
    });

    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Verify permissions
    let hasAccess = conversation.chatbot.userId === req.user.id;
    if (!hasAccess && conversation.chatbot.organizationId) {
      const membership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, conversation.chatbot.organizationId), 
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (membership) hasAccess = true;
    }

    if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

    // 1. Insert message
    const [msg] = await db.insert(schema.message).values({
      content: content.trim(),
      role: 'agent',
      chatbotId: conversation.chatbotId,
      conversationId: conversation.id,
      senderId: req.user.id,
      senderName: req.user.name || 'Support Agent',
      tokensUsed: null
    }).returning();

    // 2. Automatically change conversation mode to human, status to open, and set assignedToId if not set
    await db.update(schema.conversation)
      .set({ 
        mode: 'human',
        status: 'open',
        assignedToId: conversation.assignedToId || req.user.id,
        updatedAt: new Date()
      })
      .where(eq(schema.conversation.id, id));

    res.json({ success: true, message: msg });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to send agent message' });
  }
};