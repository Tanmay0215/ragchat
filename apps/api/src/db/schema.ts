import { pgTable, text, timestamp, boolean, integer, unique, customType, jsonb, index } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

const vector768 = customType<{ data: number[]; driverData: string }>({
  dataType() { return 'vector(768)'; },
  toDriver(val: number[]) { return `[${val.join(',')}]`; },
  fromDriver(val: string) { return val.replace(/^\[|\]$/g, '').split(',').map(Number); },
});

export const user = pgTable("User", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  image: text("image"),
  organizationId: text("organizationId"),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).notNull(),
});

export const session = pgTable("Session", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  expiresAt: timestamp("expiresAt", { precision: 3, mode: 'date' }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("Account", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt", { precision: 3, mode: 'date' }),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt", { precision: 3, mode: 'date' }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).notNull(),
}, (table) => {
  return [
    unique("Account_providerId_accountId_key").on(table.providerId, table.accountId)
  ];
});

export const verification = pgTable("Verification", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt", { precision: 3, mode: 'date' }).notNull(),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).notNull(),
  userId: text("userId").references(() => user.id, { onDelete: "cascade" }),
});

export const organization = pgTable("Organization", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  inviteCode: text("inviteCode").notNull().unique(),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

export const organizationMember = pgTable("OrganizationMember", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  organizationId: text("organizationId").notNull().references(() => organization.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  role: text("role").default("agent").notNull(), // 'owner' | 'admin' | 'agent'
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

export const chatbot = pgTable("Chatbot", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  geminiFileUri: text("geminiFileUri"),
  welcomeMessage: text("welcomeMessage").default("Hello! How can I help you today?").notNull(),
  suggestedQuestions: jsonb("suggestedQuestions").$type<string[]>().default([]).notNull(),
  teaserEnabled: boolean("teaserEnabled").default(true).notNull(),
  teaserTitle: text("teaserTitle").default("Ask me anything!"),
  teaserSubtitle: text("teaserSubtitle").default("Have questions? I reply instantly."),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "restrict", onUpdate: "cascade" }),
  organizationId: text("organizationId").references(() => organization.id, { onDelete: "cascade" }),
});

export const conversation = pgTable("Conversation", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title"),
  isBookmarked: boolean("isBookmarked").default(false).notNull(),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade", onUpdate: "cascade" }),
  status: text("status").default("open").notNull(), // 'open' | 'closed'
  mode: text("mode").default("ai").notNull(), // 'ai' | 'human'
  assignedToId: text("assignedToId").references(() => user.id, { onDelete: "set null" }),
});

export const message = pgTable("Message", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  content: text("content").notNull(),
  role: text("role").notNull(), // 'user' | 'model' | 'agent'
  tokensUsed: integer("tokensUsed"),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade", onUpdate: "cascade" }),
  conversationId: text("conversationId").references(() => conversation.id, { onDelete: "cascade", onUpdate: "cascade" }),
  senderId: text("senderId").references(() => user.id, { onDelete: "set null" }),
  senderName: text("senderName"),
});

export const userRelations = relations(user, ({ many, one }) => ({
  chatbots: many(chatbot),
  organizationMemberships: many(organizationMember),
  availabilities: many(bookingAvailability),
  primaryOrganization: one(organization, {
    fields: [user.organizationId],
    references: [organization.id],
  }),
}));

export const organizationRelations = relations(organization, ({ many }) => ({
  members: many(organizationMember),
  chatbots: many(chatbot),
}));

export const organizationMemberRelations = relations(organizationMember, ({ one }) => ({
  organization: one(organization, {
    fields: [organizationMember.organizationId],
    references: [organization.id],
  }),
  user: one(user, {
    fields: [organizationMember.userId],
    references: [user.id],
  }),
}));

export const chatbotRelations = relations(chatbot, ({ one, many }) => ({
  user: one(user, {
    fields: [chatbot.userId],
    references: [user.id],
  }),
  organization: one(organization, {
    fields: [chatbot.organizationId],
    references: [organization.id],
  }),
  conversations: many(conversation),
  messages: many(message),
  tickets: many(ticket),
  bookings: many(booking),
  availabilities: many(bookingAvailability),
}));

export const conversationRelations = relations(conversation, ({ one, many }) => ({
  chatbot: one(chatbot, {
    fields: [conversation.chatbotId],
    references: [chatbot.id],
  }),
  assignedTo: one(user, {
    fields: [conversation.assignedToId],
    references: [user.id],
  }),
  messages: many(message),
  tickets: many(ticket),
  bookings: many(booking),
}));

export const messageRelations = relations(message, ({ one }) => ({
  chatbot: one(chatbot, {
    fields: [message.chatbotId],
    references: [chatbot.id],
  }),
  conversation: one(conversation, {
    fields: [message.conversationId],
    references: [conversation.id],
  }),
  sender: one(user, {
    fields: [message.senderId],
    references: [user.id],
  }),
}));

export const document = pgTable("Document", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  mimeType: text("mimeType").notNull(),
  status: text("status").default("processing").notNull(), // 'processing' | 'ready' | 'error'
  chunkCount: integer("chunkCount").default(0).notNull(),
  isPublicArticle: boolean("isPublicArticle").default(false).notNull(),
  content: text("content"),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

export const documentChunk = pgTable("DocumentChunk", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  documentId: text("documentId").notNull().references(() => document.id, { onDelete: "cascade" }),
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  chunkIndex: integer("chunkIndex").notNull(),
  embedding: vector768("embedding"),
  metadata: jsonb("metadata").$type<{ pageNumber?: number; sourceUrl?: string }>(),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
}, (table) => {
  return [
    index("embedding_hnsw_idx").using("hnsw", table.embedding.op("vector_cosine_ops"))
  ];
});

export const documentRelations = relations(document, ({ one, many }) => ({
  chatbot: one(chatbot, { fields: [document.chatbotId], references: [chatbot.id] }),
  chunks: many(documentChunk),
}));

export const documentChunkRelations = relations(documentChunk, ({ one }) => ({
  document: one(document, { fields: [documentChunk.documentId], references: [document.id] }),
  chatbot: one(chatbot, { fields: [documentChunk.chatbotId], references: [chatbot.id] }),
}));

export const ticket = pgTable("Ticket", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").default("todo").notNull(), // 'todo' | 'in_progress' | 'done'
  priority: text("priority").default("medium").notNull(), // 'low' | 'medium' | 'high'
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade" }),
  conversationId: text("conversationId").references(() => conversation.id, { onDelete: "set null" }),
  assignedToId: text("assignedToId").references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

export const ticketRelations = relations(ticket, ({ one }) => ({
  chatbot: one(chatbot, {
    fields: [ticket.chatbotId],
    references: [chatbot.id],
  }),
  conversation: one(conversation, {
    fields: [ticket.conversationId],
    references: [conversation.id],
  }),
  assignedTo: one(user, {
    fields: [ticket.assignedToId],
    references: [user.id],
  }),
}));

export const booking = pgTable("Booking", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  customerName: text("customerName").notNull(),
  customerEmail: text("customerEmail").notNull(),
  startTime: timestamp("startTime", { precision: 3, mode: 'date' }).notNull(),
  endTime: timestamp("endTime", { precision: 3, mode: 'date' }).notNull(),
  status: text("status").default("pending").notNull(), // 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'google_busy'
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade" }),
  conversationId: text("conversationId").references(() => conversation.id, { onDelete: "set null" }),
  assignedToId: text("assignedToId").references(() => user.id, { onDelete: "set null" }),
  isGoogleEvent: boolean("isGoogleEvent").default(false).notNull(),
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

export const bookingAvailability = pgTable("BookingAvailability", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  chatbotId: text("chatbotId").notNull().references(() => chatbot.id, { onDelete: "cascade" }),
  dayOfWeek: integer("dayOfWeek").notNull(), // 0 = Sunday, 6 = Saturday
  slotStart: text("slotStart").notNull(), // e.g. "09:00"
  slotEnd: text("slotEnd").notNull(), // e.g. "17:00"
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

export const bookingRelations = relations(booking, ({ one }) => ({
  chatbot: one(chatbot, {
    fields: [booking.chatbotId],
    references: [chatbot.id],
  }),
  conversation: one(conversation, {
    fields: [booking.conversationId],
    references: [conversation.id],
  }),
  assignedTo: one(user, {
    fields: [booking.assignedToId],
    references: [user.id],
  }),
}));

export const bookingAvailabilityRelations = relations(bookingAvailability, ({ one }) => ({
  user: one(user, {
    fields: [bookingAvailability.userId],
    references: [user.id],
  }),
  chatbot: one(chatbot, {
    fields: [bookingAvailability.chatbotId],
    references: [chatbot.id],
  }),
}));

export const demoRequest = pgTable("DemoRequest", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  companySize: text("companySize"),
  useCase: text("useCase"),
  preferredSlot: text("preferredSlot"),
  message: text("message"),
  status: text("status").default("new").notNull(), // 'new' | 'contacted' | 'done'
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
});

