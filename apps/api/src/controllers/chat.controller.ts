import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from '../services/gemini';
import { processDocument, retrieveContext, processLink } from '../services/rag';


export const chatWithWidget = async (req: any, res: any) => {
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
};