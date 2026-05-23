import express from 'express';
import multer from 'multer';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from './services/gemini';
import { processDocument, retrieveContext, processLink } from './services/rag';
import { db } from './db';
import * as schema from './db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import fs from 'fs';
import { requireAuth, AuthRequest } from './middleware/auth';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// List chatbots
router.get('/chatbots', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Get single chatbot
router.get('/chatbots/:id', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Update chatbot settings
router.put('/chatbots/:id', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Update chatbot file
router.put('/chatbots/:id/file', requireAuth, upload.any(), async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        
        const { id } = req.params;
        const files = req.files as Express.Multer.File[];

        if (!files || files.length === 0) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const chatbot = await db.query.chatbot.findFirst({ where: eq(schema.chatbot.id, id as string) });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });
        
        // Verify permissions
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && (membership.role === 'owner' || membership.role === 'admin')) {
                hasAccess = true;
            }
        }

        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

        // Process files through RAG pipeline
        for (const file of files) {
            await processDocument(chatbot.id, file.path, file.mimetype, file.originalname || file.filename);
            
            // Cleanup local file
            try {
                fs.unlinkSync(file.path);
            } catch (e) {
                console.error("Error deleting file", e);
            }
        }

        const updatedChatbot = await db.query.chatbot.findFirst({
            where: eq(schema.chatbot.id, id as string),
            with: {
                organization: true
            }
        });

        res.json({ success: true, chatbot: updatedChatbot });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to update file' });
    }
});

// Add a link to chatbot
router.post('/chatbots/:id/link', requireAuth, express.json(), async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        
        const { id } = req.params;
        const { url } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'No URL provided' });
        }

        const chatbot = await db.query.chatbot.findFirst({ where: eq(schema.chatbot.id, id as string) });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });
        
        // Verify permissions
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && (membership.role === 'owner' || membership.role === 'admin')) {
                hasAccess = true;
            }
        }

        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

        // Process link through RAG pipeline
        await processLink(chatbot.id, url);

        const updatedChatbot = await db.query.chatbot.findFirst({
            where: eq(schema.chatbot.id, id as string),
            with: { organization: true }
        });

        res.json({ success: true, chatbot: updatedChatbot });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to process link' });
    }
});

// Get all documents for a chatbot
router.get('/chatbots/:id/documents', requireAuth, async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const { id } = req.params;

        const chatbot = await db.query.chatbot.findFirst({ where: eq(schema.chatbot.id, id as string) });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

        // Verify permissions
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && (membership.role === 'owner' || membership.role === 'admin' || membership.role === 'agent')) {
                hasAccess = true;
            }
        }
        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

        const docs = await db.query.document.findMany({
            where: eq(schema.document.chatbotId, id as string),
            orderBy: [sql`${schema.document.createdAt} DESC`]
        });

        res.json({ success: true, documents: docs });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to fetch documents' });
    }
});

// Delete a specific document and its chunks
router.delete('/chatbots/:id/documents/:docId', requireAuth, async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const { id, docId } = req.params;

        const chatbot = await db.query.chatbot.findFirst({ where: eq(schema.chatbot.id, id as string) });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

        // Verify permissions
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && (membership.role === 'owner' || membership.role === 'admin')) {
                hasAccess = true;
            }
        }
        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

        // Delete from documentChunk first (due to cascade it's automatic, but let's be explicit and safe)
        await db.delete(schema.documentChunk).where(eq(schema.documentChunk.documentId, docId as string));
        await db.delete(schema.document).where(
            and(
                eq(schema.document.id, docId as string),
                eq(schema.document.chatbotId, id as string)
            )
        );

        res.json({ success: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to delete document' });
    }
});

// Toggle a specific document's public article state
router.put('/chatbots/:id/documents/:docId/public', requireAuth, async (req: AuthRequest, res: any) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const { id, docId } = req.params;
        const { isPublicArticle } = req.body;

        const chatbot = await db.query.chatbot.findFirst({ where: eq(schema.chatbot.id, id as string) });
        if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

        // Verify permissions
        let hasAccess = chatbot.userId === req.user.id;
        if (!hasAccess && chatbot.organizationId) {
            const membership = await db.query.organizationMember.findFirst({
                where: and(
                    eq(schema.organizationMember.organizationId, chatbot.organizationId),
                    eq(schema.organizationMember.userId, req.user.id)
                )
            });
            if (membership && (membership.role === 'owner' || membership.role === 'admin')) {
                hasAccess = true;
            }
        }
        if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });

        await db.update(schema.document)
            .set({ isPublicArticle: !!isPublicArticle, updatedAt: new Date() })
            .where(
                and(
                    eq(schema.document.id, docId as string),
                    eq(schema.document.chatbotId, id as string)
                )
            );

        res.json({ success: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to update document public state' });
    }
});

// Delete chatbot
router.delete('/chatbots/:id', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Create a chatbot and upload file(s)
router.post('/upload', requireAuth, upload.any(), async (req: AuthRequest, res: any) => {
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
});

// Chat endpoint with streaming (Public)
router.post('/chat/:widgetId', async (req: any, res: any) => {
  try {
    const { widgetId } = req.params;
    const { message, conversationId } = req.body;

    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, widgetId as string),
    });

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    // Get or create conversation
    let conversation: any = null;
    if (conversationId) {
      conversation = await db.query.conversation.findFirst({
        where: eq(schema.conversation.id, conversationId as string),
      });
      if (!conversation || conversation.chatbotId !== chatbot.id) {
        return res.status(404).json({ error: 'Conversation not found' });
      }
    } else {
      // Create new conversation
      [conversation] = await db.insert(schema.conversation).values({
          chatbotId: chatbot.id,
          title: null,
          status: 'open',
          mode: 'ai'
      }).returning();
    }

    // Save user message
    await db.insert(schema.message).values({
        content: message,
        role: 'user',
        chatbotId: chatbot.id,
        conversationId: conversation.id,
        tokensUsed: null
    });

    // Detect explicit human agent request keywords
    const triggerHuman = message.toLowerCase().match(/\b(human|agent|operator|support|person|chat with someone|speak to someone|help desk|live chat)\b/i);
    const isHumanMode = conversation.mode === 'human' || triggerHuman;

    if (isHumanMode) {
      let transferMsg = null;
      if (triggerHuman && conversation.mode !== 'human') {
        // Change conversation mode to human
        await db.update(schema.conversation)
          .set({ mode: 'human', status: 'open', updatedAt: new Date() })
          .where(eq(schema.conversation.id, conversation.id));

        // Insert a system notice message
        transferMsg = "Transferring you to a human operator. One of our agents will reply here shortly! 👋";
        await db.insert(schema.message).values({
            content: transferMsg,
            role: 'agent',
            senderName: 'System',
            chatbotId: chatbot.id,
            conversationId: conversation.id,
            tokensUsed: null
        });
      }

      // If in human mode, just save the message, return the notice (if any) and end
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.write(`data: ${JSON.stringify({ 
        chunk: transferMsg || '', 
        done: true, 
        conversationId: conversation.id, 
        mode: 'human' 
      })}\n\n`);
      res.end();
      return;
    }

    // Set up streaming response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let fullAnswer = '';
    let tokensUsed = 0;

    try {
      const simple = isSimpleMessage(message);
      let stream: AsyncGenerator<any>;

      if (!simple) {
        // Retrieve relevant context from vector store, then generate with RAG
        const context = await retrieveContext(chatbot.id, message);
        stream = generateAnswerStream(message, context, chatbot.name);
      } else {
        stream = generateSimpleChatStream(message, chatbot.name);
      }

      for await (const chunk of stream) {
        if (typeof chunk === 'string') {
          fullAnswer += chunk;
          res.write(`data: ${JSON.stringify({ chunk, done: false })}\n\n`);
        } else if (chunk && typeof chunk === 'object' && 'tokensUsed' in chunk) {
          tokensUsed = chunk.tokensUsed || 0;
        }
      }

      // Save model response with token usage
      await db.insert(schema.message).values({
          content: fullAnswer,
          role: 'model',
          chatbotId: chatbot.id,
          conversationId: conversation.id,
          tokensUsed: tokensUsed || null
      });

      // Generate title if this is the first exchange in the conversation
      if (!conversation.title) {
        const title = generateConversationTitle();
        await db.update(schema.conversation)
          .set({ title, updatedAt: new Date() })
          .where(eq(schema.conversation.id, conversation.id));
        conversation.title = title;
      }

      // Send final message with conversation ID
      res.write(`data: ${JSON.stringify({ done: true, tokensUsed, conversationId: conversation.id, mode: 'ai' })}\n\n`);
      res.end();
    } catch (streamError) {
      console.error('Streaming error:', streamError);
      res.write(`data: ${JSON.stringify({ error: 'Streaming failed', done: true })}\n\n`);
      res.end();
    }
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Chat failed' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Chat failed', done: true })}\n\n`);
      res.end();
    }
  }
});

// Get conversations for a chatbot (Authenticated Dashboard)
router.get('/chatbots/:id/conversations', requireAuth, async (req: AuthRequest, res: any) => {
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
        }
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
});

// Get messages for a conversation (Authenticated Dashboard)
router.get('/conversations/:id/messages', requireAuth, async (req: AuthRequest, res: any) => {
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

    const messages = await db.query.message.findMany({
      where: eq(schema.message.conversationId, id as string),
      orderBy: [asc(schema.message.createdAt)],
    });

    res.json({ messages, conversation });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Create a new conversation (Authenticated Dashboard)
router.post('/chatbots/:id/conversations', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Delete a conversation (Authenticated Dashboard)
router.delete('/conversations/:id', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Get token usage analytics for a chatbot (Authenticated Dashboard)
router.get('/chatbots/:id/analytics', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Public endpoint to get chatbot configuration for the widget
router.get('/public/chatbots/:id', async (req: any, res: any) => {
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
});

// Public endpoint to get messages for a conversation in the widget (polling)
router.get('/public/conversations/:id/messages', async (req: any, res: any) => {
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
});

// Public endpoint to get search-matching public articles for a widget
router.get('/public/chatbots/:widgetId/articles', async (req: any, res: any) => {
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
});

// Public endpoint to get a single public article's markdown content
router.get('/public/articles/:articleId', async (req: any, res: any) => {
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
});

// Public endpoint to request a human operator in the widget
router.post('/public/conversations/:id/request-human', async (req: any, res: any) => {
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
});


/* ==========================================================================
   ORGANIZATION & TEAM MANAGEMENT ENDPOINTS (Admin Panel)
   ========================================================================== */

// Create organization
router.post('/organizations', requireAuth, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Organization name is required' });

    // Generate a 6-character random invite code
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // 1. Create Organization
    const [org] = await db.insert(schema.organization).values({
      name: name.trim(),
      inviteCode,
    }).returning();

    // 2. Add creator as owner
    await db.insert(schema.organizationMember).values({
      organizationId: org.id,
      userId: req.user.id,
      role: 'owner',
    });

    res.json({ success: true, organization: org });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create organization' });
  }
});

// Get user's organizations
router.get('/organizations', requireAuth, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    // Find memberships and join with Organization
    const memberships = await db.query.organizationMember.findMany({
      where: eq(schema.organizationMember.userId, req.user.id),
      with: {
        organization: true
      }
    });

    const organizations = memberships.map(m => ({
      ...m.organization,
      myRole: m.role,
    }));

    res.json({ organizations });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

// Join organization using invite code
router.post('/organizations/join', requireAuth, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { inviteCode } = req.body;
    if (!inviteCode) return res.status(400).json({ error: 'Invite code is required' });

    // Find organization by invite code
    const org = await db.query.organization.findFirst({
      where: eq(schema.organization.inviteCode, inviteCode.trim().toUpperCase())
    });

    if (!org) {
      return res.status(404).json({ error: 'Organization not found. Check the code.' });
    }

    // Check if already a member
    const existingMember = await db.query.organizationMember.findFirst({
      where: and(
        eq(schema.organizationMember.organizationId, org.id), 
        eq(schema.organizationMember.userId, req.user.id)
      )
    });

    if (existingMember) {
      return res.status(400).json({ error: 'You are already a member of this organization' });
    }

    // Add user as an agent
    const [membership] = await db.insert(schema.organizationMember).values({
      organizationId: org.id,
      userId: req.user.id,
      role: 'agent',
    }).returning();

    res.json({ success: true, organization: org, role: membership.role });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to join organization' });
  }
});

// Get organization members
router.get('/organizations/:id/members', requireAuth, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;

    // Verify user is a member of the organization
    const myMembership = await db.query.organizationMember.findFirst({
      where: and(
        eq(schema.organizationMember.organizationId, id), 
        eq(schema.organizationMember.userId, req.user.id)
      )
    });

    if (!myMembership) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const members = await db.query.organizationMember.findMany({
      where: eq(schema.organizationMember.organizationId, id),
      with: {
        user: {
          columns: { id: true, name: true, email: true, image: true }
        }
      }
    });

    res.json({ members });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Link chatbot to organization
router.put('/chatbots/:id/organization', requireAuth, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { organizationId } = req.body; // Can be null to unlink

    // Verify chatbot belongs to user
    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id)
    });

    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });
    if (chatbot.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // If providing organizationId, verify user is in that organization
    if (organizationId) {
      const myMembership = await db.query.organizationMember.findFirst({
        where: and(
          eq(schema.organizationMember.organizationId, organizationId), 
          eq(schema.organizationMember.userId, req.user.id)
        )
      });
      if (!myMembership) {
        return res.status(403).json({ error: 'Forbidden: You are not a member of this organization' });
      }
    }

    await db.update(schema.chatbot)
      .set({ organizationId: organizationId || null, updatedAt: new Date() })
      .where(eq(schema.chatbot.id, id));

    const updatedChatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id),
      with: {
        organization: true
      }
    });

    res.json({ success: true, chatbot: updatedChatbot });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update chatbot organization' });
  }
});


/* ==========================================================================
   LIVE AGENT INBOX WORKSPACE ENDPOINTS (Real-time Manual Chat Operator Panel)
   ========================================================================= */

// Update conversation (title, isBookmarked)
router.patch('/conversations/:id', requireAuth, express.json(), async (req: AuthRequest, res: any) => {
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

    res.json({ success: true, conversation: updatedConversation });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update conversation' });
  }
});

// Assign conversation to agent (or unassign)
router.put('/conversations/:id/assign', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Update conversation mode (ai vs human)
router.put('/conversations/:id/mode', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Update conversation status (open vs closed)
router.put('/conversations/:id/status', requireAuth, async (req: AuthRequest, res: any) => {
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
});

// Send message as agent/operator (Manual Live Agent Reply)
router.post('/conversations/:id/agent-message', requireAuth, async (req: AuthRequest, res: any) => {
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
});

export default router;
