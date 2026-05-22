import { pgTable, text, timestamp, boolean, integer, unique, foreignKey } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const user = pgTable("User", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  image: text("image"),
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
  createdAt: timestamp("createdAt", { precision: 3, mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { precision: 3, mode: 'date' }).$defaultFn(() => new Date()).notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "restrict", onUpdate: "cascade" }),
  organizationId: text("organizationId").references(() => organization.id, { onDelete: "set null" }),
});

export const conversation = pgTable("Conversation", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title"),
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

export const userRelations = relations(user, ({ many }) => ({
  chatbots: many(chatbot),
  organizationMemberships: many(organizationMember),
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
