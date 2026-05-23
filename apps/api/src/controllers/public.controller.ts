import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from '../services/gemini';
import { processDocument, retrieveContext, processLink } from '../services/rag';


export const getPublicChatbot = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id as string),
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    res.json({
      chatbot: {
        id: chatbot.id,
        name: chatbot.name,
        welcomeMessage: chatbot.welcomeMessage,
        suggestedQuestions: chatbot.suggestedQuestions || [],
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch chatbot config' });
  }
};

export const getPublicConversationMessages = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id as string),
      with: { chatbot: true }
    });
    
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    const messages = await db.query.message.findMany({
      where: eq(schema.message.conversationId, id as string),
      orderBy: [asc(schema.message.createdAt)],
    });

    res.json({ 
      messages: messages.map(m => ({
        id: m.id,
        role: m.role === 'agent' ? 'assistant' : m.role === 'model' ? 'assistant' : 'user', // normalize role for widget
        actualRole: m.role,
        content: m.content,
        createdAt: m.createdAt,
        senderName: m.senderName
      })), 
      conversation: { 
        id: conversation.id, 
        mode: conversation.mode, 
        status: conversation.status,
        chatbotId: conversation.chatbotId,
        welcomeMessage: conversation.chatbot.welcomeMessage
      } 
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

export const getPublicArticles = async (req: any, res: any) => {
  try {
    const { widgetId } = req.params;
    const { search } = req.query;

    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, widgetId as string),
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    const whereClause = and(
      eq(schema.document.chatbotId, widgetId as string),
      eq(schema.document.isPublicArticle, true),
      eq(schema.document.status, 'ready')
    );

    let docs = await db.query.document.findMany({
      where: whereClause,
      orderBy: [desc(schema.document.createdAt)],
    });

    if (search && (search as string).trim()) {
      const query = (search as string).toLowerCase();
      docs = docs.filter(d => 
        d.name.toLowerCase().includes(query) || 
        (d.content && d.content.toLowerCase().includes(query))
      );
    }

    res.json({
      success: true,
      articles: docs.map(d => ({
        id: d.id,
        name: d.name,
        createdAt: d.createdAt,
        chunkCount: d.chunkCount
      }))
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch public articles' });
  }
};

export const getPublicArticle = async (req: any, res: any) => {
  try {
    const { articleId } = req.params;

    const doc = await db.query.document.findFirst({
      where: eq(schema.document.id, articleId as string),
      with: {
        chunks: {
          orderBy: [asc(schema.documentChunk.chunkIndex)]
        }
      }
    });

    if (!doc || !doc.isPublicArticle || doc.status !== 'ready') {
      return res.status(404).json({ error: 'Article not found' });
    }

    // Fallback: If content field is empty, reconstruct from chunks
    let content = doc.content;
    if (!content && doc.chunks) {
      content = doc.chunks.map(c => c.content).join('\n\n');
    }

    res.json({
      success: true,
      article: {
        id: doc.id,
        name: doc.name,
        content: content || 'No content available.',
        createdAt: doc.createdAt
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch public article body' });
  }
};

export const requestHumanAgent = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    
    const conversation = await db.query.conversation.findFirst({
      where: eq(schema.conversation.id, id as string),
      with: { chatbot: true }
    });
    
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Update conversation mode to human
    await db.update(schema.conversation)
      .set({ mode: 'human', status: 'open', updatedAt: new Date() })
      .where(eq(schema.conversation.id, id as string));

    // Save a system transfer message
    const transferMsg = "Transferring you to a human operator. One of our agents will reply here shortly! 👋";
    const [insertedMsg] = await db.insert(schema.message).values({
        content: transferMsg,
        role: 'agent',
        senderName: 'System',
        chatbotId: conversation.chatbotId,
        conversationId: conversation.id,
        tokensUsed: null
    }).returning();

    res.json({ 
      success: true, 
      message: {
        id: insertedMsg.id,
        role: 'assistant',
        actualRole: 'agent',
        content: insertedMsg.content,
        createdAt: insertedMsg.createdAt,
        senderName: 'System'
      }, 
      mode: 'human' 
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to request human' });
  }
};