import { Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';

/**
 * Helper to check if user has access to a chatbot (as owner or organization member)
 */
async function checkChatbotAccess(chatbotId: string, userId: string): Promise<boolean> {
  const chatbot = await db.query.chatbot.findFirst({
    where: eq(schema.chatbot.id, chatbotId),
  });

  if (!chatbot) return false;

  if (chatbot.userId === userId) return true;

  if (chatbot.organizationId) {
    const membership = await db.query.organizationMember.findFirst({
      where: and(
        eq(schema.organizationMember.organizationId, chatbot.organizationId),
        eq(schema.organizationMember.userId, userId)
      ),
    });
    if (membership) return true;
  }

  return false;
}

/**
 * Fetch all tickets for a specific chatbot
 */
export const getTicketsForChatbot = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const chatbotId = req.params.id as string;

    const hasAccess = await checkChatbotAccess(chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const tickets = await db.query.ticket.findMany({
      where: eq(schema.ticket.chatbotId, chatbotId),
      orderBy: [desc(schema.ticket.updatedAt)],
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    res.json({ tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
};

/**
 * Create a new ticket
 */
export const createTicket = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { title, description, status, priority, chatbotId, conversationId, assignedToId } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    if (!chatbotId) {
      return res.status(400).json({ error: 'Chatbot ID is required' });
    }

    const hasAccess = await checkChatbotAccess(chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const [newTicket] = await db.insert(schema.ticket).values({
      title: title.trim(),
      description: description || null,
      status: status || 'todo',
      priority: priority || 'medium',
      chatbotId,
      conversationId: conversationId || null,
      assignedToId: assignedToId || null,
      updatedAt: new Date()
    }).returning();

    // Fetch full ticket details with relation info
    const fullTicket = await db.query.ticket.findFirst({
      where: eq(schema.ticket.id, newTicket.id),
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    res.json({ ticket: fullTicket });
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
};

/**
 * Update an existing ticket
 */
export const updateTicket = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id as string;
    const { title, description, status, priority, assignedToId, conversationId } = req.body;

    // Find existing ticket
    const existingTicket = await db.query.ticket.findFirst({
      where: eq(schema.ticket.id, id),
    });

    if (!existingTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const hasAccess = await checkChatbotAccess(existingTicket.chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updates: any = { updatedAt: new Date() };
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description || null;
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (assignedToId !== undefined) updates.assignedToId = assignedToId || null;
    if (conversationId !== undefined) updates.conversationId = conversationId || null;

    await db.update(schema.ticket)
      .set(updates)
      .where(eq(schema.ticket.id, id));

    const fullTicket = await db.query.ticket.findFirst({
      where: eq(schema.ticket.id, id),
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    res.json({ success: true, ticket: fullTicket });
  } catch (error) {
    console.error('Error updating ticket:', error);
    res.status(500).json({ error: 'Failed to update ticket' });
  }
};

/**
 * Delete a ticket
 */
export const deleteTicket = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id as string;

    // Find existing ticket
    const existingTicket = await db.query.ticket.findFirst({
      where: eq(schema.ticket.id, id),
    });

    if (!existingTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const hasAccess = await checkChatbotAccess(existingTicket.chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db.delete(schema.ticket).where(eq(schema.ticket.id, id));

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting ticket:', error);
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
};
