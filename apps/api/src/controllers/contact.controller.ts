import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';

export const createDemoRequest = async (req: Request, res: Response) => {
  try {
    const { name, email, company, size, useCase, slot, message } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const [record] = await db.insert(schema.demoRequest).values({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      company: company ? String(company).trim() : null,
      companySize: size ? String(size).trim() : null,
      useCase: useCase ? String(useCase).trim() : null,
      preferredSlot: slot ? String(slot).trim() : null,
      message: message ? String(message).trim() : null,
    }).returning();

    res.status(201).json({ success: true, id: record.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to save demo request' });
  }
};
