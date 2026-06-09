import { Request, Response } from 'express';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { AuthRequest } from '../middleware/auth';
import fs from 'fs';
import { generateAnswerStream, generateSimpleChatStream, isSimpleMessage, generateConversationTitle } from '../services/gemini';
import { processDocument, retrieveContext, processLink } from '../services/rag';


export const createOrganization = async (req: AuthRequest, res: any) => {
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
};

export const getOrganizations = async (req: AuthRequest, res: any) => {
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
};

export const joinOrganization = async (req: AuthRequest, res: any) => {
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
};

export const getOrganizationMembers = async (req: AuthRequest, res: any) => {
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
};

export const deleteOrganization = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;

    const myMembership = await db.query.organizationMember.findFirst({
      where: and(
        eq(schema.organizationMember.organizationId, id), 
        eq(schema.organizationMember.userId, req.user.id)
      )
    });

    if (!myMembership || myMembership.role !== 'owner') {
      return res.status(403).json({ error: 'Forbidden: Only owners can delete the organization' });
    }

    // First unlink any chatbots
    await db.update(schema.chatbot)
      .set({ organizationId: null })
      .where(eq(schema.chatbot.organizationId, id));

    // Delete members
    await db.delete(schema.organizationMember)
      .where(eq(schema.organizationMember.organizationId, id));

    // Delete organization
    await db.delete(schema.organization)
      .where(eq(schema.organization.id, id));

    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete organization' });
  }
};

export const updateChatbotOrganization = async (req: AuthRequest, res: any) => {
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

    if (!updatedChatbot) return res.status(404).json({ error: 'Chatbot not found after update' });

    const usageResult = await db.select({ count: sql<number>`count(*)` })
      .from(schema.message)
      .where(and(
        eq(schema.message.chatbotId, id),
        eq(schema.message.role, 'model')
      ));

    const chatbotWithUsage = {
      ...updatedChatbot,
      messageUsage: Number(usageResult[0]?.count || 0)
    };

    res.json({ success: true, chatbot: chatbotWithUsage });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update chatbot organization' });
  }
};

export const updateOrganization = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Organization name is required' });
    }

    // Verify user is owner/admin of the organization
    const myMembership = await db.query.organizationMember.findFirst({
      where: and(
        eq(schema.organizationMember.organizationId, id), 
        eq(schema.organizationMember.userId, req.user.id)
      )
    });

    if (!myMembership || (myMembership.role !== 'owner' && myMembership.role !== 'admin')) {
      return res.status(403).json({ error: 'Forbidden: Only owners and admins can update the organization' });
    }

    const [updatedOrg] = await db.update(schema.organization)
      .set({ name: name.trim(), updatedAt: new Date() })
      .where(eq(schema.organization.id, id))
      .returning();

    res.json({ success: true, organization: updatedOrg });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update organization' });
  }
};

export const mockInviteMember = async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.params.id as string;
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Email is required' });
    }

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

    const emailTrimmed = email.trim().toLowerCase();

    // Check if user exists
    let invitee = await db.query.user.findFirst({
      where: eq(schema.user.email, emailTrimmed)
    });

    if (!invitee) {
      // Create a mock user
      const emailPrefix = emailTrimmed.split('@')[0];
      const name = emailPrefix.split(/[-_.]/).map((part: string) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
      
      const [newMockUser] = await db.insert(schema.user).values({
        name,
        email: emailTrimmed,
        emailVerified: true,
        updatedAt: new Date(),
      }).returning();
      
      invitee = newMockUser;
    }

    // Check if already a member of this organization
    const existingMember = await db.query.organizationMember.findFirst({
      where: and(
        eq(schema.organizationMember.organizationId, id),
        eq(schema.organizationMember.userId, invitee.id)
      )
    });

    if (existingMember) {
      return res.status(400).json({ error: 'User is already a member of this organization' });
    }

    // Add member as agent
    const [membership] = await db.insert(schema.organizationMember).values({
      organizationId: id,
      userId: invitee.id,
      role: 'agent',
    }).returning();

    // Re-query the full member object (with user details) so we can return it
    const fullMember = await db.query.organizationMember.findFirst({
      where: eq(schema.organizationMember.id, membership.id),
      with: {
        user: {
          columns: { id: true, name: true, email: true, image: true }
        }
      }
    });

    res.json({ 
      success: true, 
      member: fullMember,
      message: `Mock invitation email sent to ${emailTrimmed}!`
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to invite member' });
  }
};