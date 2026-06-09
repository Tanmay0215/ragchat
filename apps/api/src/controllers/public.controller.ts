import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, or, sql } from 'drizzle-orm';

export const getPublicChatbot = async (req: Request, res: Response) => {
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
        teaserEnabled: chatbot.teaserEnabled,
        teaserTitle: chatbot.teaserTitle,
        teaserSubtitle: chatbot.teaserSubtitle,
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch chatbot config' });
  }
};

export const getPublicChatbotByCompany = async (req: Request, res: Response) => {
  try {
    const { company } = req.params;
    if (!company) {
      return res.status(400).json({ error: 'Company parameter is required' });
    }

    const companyStr = company as string;
    const companyClean = companyStr.toLowerCase().replace(/-/g, ' ');

    // 1. Try finding by organization name (case-insensitive)
    const org = await db.query.organization.findFirst({
      where: sql`lower(${schema.organization.name}) = ${companyClean} or lower(${schema.organization.name}) = ${companyStr.toLowerCase()}`
    });

    let chatbot = null;
    if (org) {
      chatbot = await db.query.chatbot.findFirst({
        where: eq(schema.chatbot.organizationId, org.id),
      });
    }

    // 2. If not found by organization, try finding by chatbot name or chatbot ID directly
    if (!chatbot) {
      chatbot = await db.query.chatbot.findFirst({
        where: sql`lower(${schema.chatbot.name}) = ${companyClean} or lower(${schema.chatbot.name}) = ${companyStr.toLowerCase()} or ${schema.chatbot.id} = ${companyStr}`
      });
    }

    if (!chatbot) {
      return res.status(404).json({ error: 'Chatbot not found for the specified company' });
    }

    // Retrieve organization name if not already resolved
    let orgName = org ? org.name : null;
    if (!orgName && chatbot.organizationId) {
      const chatbotOrg = await db.query.organization.findFirst({
        where: eq(schema.organization.id, chatbot.organizationId),
      });
      if (chatbotOrg) orgName = chatbotOrg.name;
    }

    res.json({
      chatbot: {
        id: chatbot.id,
        name: chatbot.name,
        welcomeMessage: chatbot.welcomeMessage,
        suggestedQuestions: chatbot.suggestedQuestions || [],
        teaserEnabled: chatbot.teaserEnabled,
        teaserTitle: chatbot.teaserTitle,
        teaserSubtitle: chatbot.teaserSubtitle,
        organizationName: orgName || chatbot.name
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch chatbot config by company' });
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

/**
 * Fetch available time slots for a chatbot (public)
 */
export const getPublicAvailability = async (req: any, res: any) => {
  try {
    const { id } = req.params; // chatbotId
    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id as string),
    });

    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

    // Fetch customized availabilities
    const customAvails = await db.query.bookingAvailability.findMany({
      where: eq(schema.bookingAvailability.chatbotId, chatbot.id),
    });

    // Fetch existing bookings (pending, confirmed, google_busy) for the next 14 days
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const fourteenDaysLater = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);

    const activeBookings = await db.query.booking.findMany({
      where: and(
        eq(schema.booking.chatbotId, chatbot.id),
        or(
          eq(schema.booking.status, 'pending'),
          eq(schema.booking.status, 'confirmed'),
          eq(schema.booking.status, 'google_busy')
        )
      ),
    });

    // Generate slots
    const availableSlots = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
      const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday

      // Get active hours for this day
      let daySlots = customAvails.filter(a => a.dayOfWeek === dayOfWeek);
      if (daySlots.length === 0) {
        // Default to Mon-Fri 09:00 - 17:00
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
          daySlots = [{ slotStart: '09:00', slotEnd: '17:00' } as any];
        }
      }

      for (const slot of daySlots) {
        const [startHour, startMin] = slot.slotStart.split(':').map(Number);
        const [endHour, endMin] = slot.slotEnd.split(':').map(Number);

        // Generate hourly slots
        let currentHour = startHour;
        while (currentHour < endHour) {
          const slotStart = new Date(date);
          slotStart.setHours(currentHour, 0, 0, 0);
          
          const slotEnd = new Date(date);
          slotEnd.setHours(currentHour + 1, 0, 0, 0);

          // Check if slot overlaps with any booking
          const hasConflict = activeBookings.some(b => {
            const bStart = new Date(b.startTime);
            const bEnd = new Date(b.endTime);
            return bStart < slotEnd && bEnd > slotStart;
          });

          // Check if slot is in the past
          const isPast = slotStart < new Date();

          if (!hasConflict && !isPast) {
            availableSlots.push({
              startTime: slotStart.toISOString(),
              endTime: slotEnd.toISOString(),
            });
          }

          currentHour++;
        }
      }
    }

    res.json({ success: true, slots: availableSlots });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
};

/**
 * Record a public visitor booking
 */
export const createPublicBooking = async (req: any, res: any) => {
  try {
    const { id } = req.params; // chatbotId
    const { title, customerName, customerEmail, startTime, endTime, conversationId } = req.body;

    if (!title || !customerName || !customerEmail || !startTime || !endTime) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id as string),
    });

    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

    // Insert booking
    const [newBooking] = await db.insert(schema.booking).values({
      title: title.trim(),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      status: 'pending',
      chatbotId: chatbot.id,
      conversationId: conversationId || null,
      assignedToId: chatbot.userId, // assign to chatbot owner by default
      isGoogleEvent: false,
      updatedAt: new Date()
    }).returning();

    // If conversation exists, insert a beautiful System Message notification
    if (conversationId) {
      const formattedDate = new Date(startTime).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const messageContent = `📅 **Appointment Scheduled**\n\nMeeting: **${title}**\nTime: **${formattedDate}**\nName: **${customerName}**\nEmail: **${customerEmail}**\n\n*The appointment is currently pending confirmation from our support team!*`;

      await db.insert(schema.message).values({
        content: messageContent,
        role: 'model',
        senderName: 'System',
        chatbotId: chatbot.id,
        conversationId,
        tokensUsed: null
      });
    }

    res.json({ success: true, booking: newBooking });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to record booking' });
  }
};

/**
 * Serve all active bookings for a chatbot in iCal (.ics) format
 */
export const getPublicBookingsICalFeed = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // chatbotId
    const chatbot = await db.query.chatbot.findFirst({
      where: eq(schema.chatbot.id, id as string),
    });

    if (!chatbot) return res.status(404).json({ error: 'Chatbot not found' });

    // Fetch active bookings (pending, confirmed)
    const bookings = await db.query.booking.findMany({
      where: and(
        eq(schema.booking.chatbotId, chatbot.id),
        or(
          eq(schema.booking.status, 'pending'),
          eq(schema.booking.status, 'confirmed')
        )
      ),
      orderBy: [asc(schema.booking.startTime)],
    });

    // Generate iCal content
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//RAGChat//ChatbotBookings//EN`,
      'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:RAGChat - ${chatbot.name} Bookings`,
      'METHOD:PUBLISH'
    ];

    const formatICalDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    for (const b of bookings) {
      icsLines.push('BEGIN:VEVENT');
      icsLines.push(`UID:booking-${b.id}@ragchat.com`);
      icsLines.push(`DTSTAMP:${formatICalDate(new Date(b.createdAt))}`);
      icsLines.push(`DTSTART:${formatICalDate(new Date(b.startTime))}`);
      icsLines.push(`DTEND:${formatICalDate(new Date(b.endTime))}`);
      icsLines.push(`SUMMARY:${b.title}`);
      icsLines.push(`DESCRIPTION:Customer: ${b.customerName} (${b.customerEmail})\\nStatus: ${b.status}`);
      icsLines.push('END:VEVENT');
    }

    icsLines.push('END:VCALENDAR');

    const icsContent = icsLines.join('\r\n');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="bookings-${chatbot.id}.ics"`);
    res.send(icsContent);
  } catch (e) {
    console.error('Error generating iCal feed:', e);
    res.status(500).json({ error: 'Failed to generate iCal feed' });
  }
};