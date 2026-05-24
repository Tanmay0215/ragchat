import { db } from '../db';
import * as schema from '../db/schema';
import { eq, asc, and } from 'drizzle-orm';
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
 * Fetch all bookings for a chatbot
 */
export const getBookingsForChatbot = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const chatbotId = req.params.id as string;

    const hasAccess = await checkChatbotAccess(chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Fetch bookings ordered by startTime ascending
    const bookings = await db.query.booking.findMany({
      where: eq(schema.booking.chatbotId, chatbotId),
      orderBy: [asc(schema.booking.startTime)],
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    // Also fetch availability for this user/chatbot
    const availabilities = await db.query.bookingAvailability.findMany({
      where: and(
        eq(schema.bookingAvailability.chatbotId, chatbotId),
        eq(schema.bookingAvailability.userId, req.user.id)
      )
    });

    res.json({ bookings, availabilities });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

/**
 * Create a booking manually (Admin)
 */
export const createBookingAdmin = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { title, customerName, customerEmail, startTime, endTime, chatbotId, conversationId, assignedToId, status } = req.body;

    if (!title || !customerName || !customerEmail || !startTime || !endTime || !chatbotId) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const hasAccess = await checkChatbotAccess(chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const [newBooking] = await db.insert(schema.booking).values({
      title: title.trim(),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      status: status || 'pending',
      chatbotId,
      conversationId: conversationId || null,
      assignedToId: assignedToId || req.user.id,
      isGoogleEvent: false,
      updatedAt: new Date()
    }).returning();

    const fullBooking = await db.query.booking.findFirst({
      where: eq(schema.booking.id, newBooking.id),
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    res.json({ booking: fullBooking });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

/**
 * Update an existing booking
 */
export const updateBooking = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id as string;
    const { title, customerName, customerEmail, startTime, endTime, status, assignedToId, conversationId } = req.body;

    const existingBooking = await db.query.booking.findFirst({
      where: eq(schema.booking.id, id),
    });

    if (!existingBooking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const hasAccess = await checkChatbotAccess(existingBooking.chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updates: any = { updatedAt: new Date() };
    if (title !== undefined) updates.title = title.trim();
    if (customerName !== undefined) updates.customerName = customerName.trim();
    if (customerEmail !== undefined) updates.customerEmail = customerEmail.trim().toLowerCase();
    if (startTime !== undefined) updates.startTime = new Date(startTime);
    if (endTime !== undefined) updates.endTime = new Date(endTime);
    if (status !== undefined) updates.status = status;
    if (assignedToId !== undefined) updates.assignedToId = assignedToId || null;
    if (conversationId !== undefined) updates.conversationId = conversationId || null;

    await db.update(schema.booking)
      .set(updates)
      .where(eq(schema.booking.id, id));

    const fullBooking = await db.query.booking.findFirst({
      where: eq(schema.booking.id, id),
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    res.json({ success: true, booking: fullBooking });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
};

/**
 * Delete a booking
 */
export const deleteBooking = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id as string;

    const existingBooking = await db.query.booking.findFirst({
      where: eq(schema.booking.id, id),
    });

    if (!existingBooking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const hasAccess = await checkChatbotAccess(existingBooking.chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db.delete(schema.booking).where(eq(schema.booking.id, id));

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
};

/**
 * Save user availability slots
 */
export const saveAvailability = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { chatbotId, slots } = req.body; // slots: { dayOfWeek: number, slotStart: string, slotEnd: string }[]

    if (!chatbotId || !Array.isArray(slots)) {
      return res.status(400).json({ error: 'Chatbot ID and slots array are required' });
    }

    const hasAccess = await checkChatbotAccess(chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Replace current availabilities for this user and chatbot
    await db.delete(schema.bookingAvailability).where(
      and(
        eq(schema.bookingAvailability.chatbotId, chatbotId),
        eq(schema.bookingAvailability.userId, req.user.id)
      )
    );

    if (slots.length > 0) {
      const inserts = slots.map(slot => ({
        userId: req.user!.id,
        chatbotId,
        dayOfWeek: slot.dayOfWeek,
        slotStart: slot.slotStart,
        slotEnd: slot.slotEnd,
        updatedAt: new Date()
      }));

      await db.insert(schema.bookingAvailability).values(inserts);
    }

    const updatedAvailabilities = await db.query.bookingAvailability.findMany({
      where: and(
        eq(schema.bookingAvailability.chatbotId, chatbotId),
        eq(schema.bookingAvailability.userId, req.user.id)
      )
    });

    res.json({ success: true, availabilities: updatedAvailabilities });
  } catch (error) {
    console.error('Error saving availability:', error);
    res.status(500).json({ error: 'Failed to save availability' });
  }
};

/**
 * Import Google Calendar busy events
 */
export const importGoogleCalendarSlots = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { chatbotId, events } = req.body; // events: { title: string, startTime: string, endTime: string }[]

    if (!chatbotId || !Array.isArray(events)) {
      return res.status(400).json({ error: 'Chatbot ID and events array are required' });
    }

    const hasAccess = await checkChatbotAccess(chatbotId, req.user.id);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Delete existing Google events for this user to avoid duplication during re-sync
    await db.delete(schema.booking).where(
      and(
        eq(schema.booking.chatbotId, chatbotId),
        eq(schema.booking.assignedToId, req.user.id),
        eq(schema.booking.isGoogleEvent, true)
      )
    );

    if (events.length > 0) {
      const inserts = events.map(evt => ({
        title: evt.title || 'Google Calendar Event (Busy)',
        customerName: 'Google Synced Slot',
        customerEmail: 'sync@calendar.google.com',
        startTime: new Date(evt.startTime),
        endTime: new Date(evt.endTime),
        status: 'google_busy',
        chatbotId,
        assignedToId: req.user!.id,
        isGoogleEvent: true,
        updatedAt: new Date()
      }));

      await db.insert(schema.booking).values(inserts);
    }

    // Return the updated list of bookings
    const bookings = await db.query.booking.findMany({
      where: eq(schema.booking.chatbotId, chatbotId),
      orderBy: [asc(schema.booking.startTime)],
      with: {
        conversation: true,
        assignedTo: {
          columns: { id: true, name: true, email: true }
        }
      }
    });

    res.json({ success: true, bookings });
  } catch (error) {
    console.error('Error importing calendar events:', error);
    res.status(500).json({ error: 'Failed to import calendar events' });
  }
};
