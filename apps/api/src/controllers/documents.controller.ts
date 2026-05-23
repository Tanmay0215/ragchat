import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from '../services/gemini';
import { processDocument, retrieveContext, processLink } from '../services/rag';


export const uploadDocumentFile = async (req: AuthRequest, res: any) => {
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
};

export const addDocumentLink = async (req: AuthRequest, res: any) => {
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
};

export const getDocuments = async (req: AuthRequest, res: any) => {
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
};

export const deleteDocument = async (req: AuthRequest, res: any) => {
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
};

export const updateDocumentPublicStatus = async (req: AuthRequest, res: any) => {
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
};