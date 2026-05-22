# API Reference

Base URL: `http://localhost:3001` (dev) or your deployed API host.

All authenticated endpoints require a valid session cookie set by `better-auth`. Pass it in the `Cookie` header or rely on the browser's automatic cookie handling from the same origin.

---

## Authentication

### Sign up
```
POST /api/auth/sign-up/email
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secret",
  "name": "Alice"
}
```

### Sign in
```
POST /api/auth/sign-in/email
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secret"
}
```

### Sign out
```
POST /api/auth/sign-out
```

Auth routes are handled by `better-auth` at `/api/auth/*`. See the [better-auth documentation](https://better-auth.dev) for the full list of auth endpoints.

---

## Chatbots

### List chatbots
```
GET /api/chatbots
```
Returns all chatbots owned by or shared with the authenticated user.

**Response**
```json
{
  "chatbots": [
    {
      "id": "uuid",
      "name": "Acme Support Bot",
      "welcomeMessage": "Hello! How can I help?",
      "suggestedQuestions": ["What is your return policy?"],
      "organizationId": null,
      "createdAt": "2025-05-01T10:00:00.000Z",
      "updatedAt": "2025-05-01T10:00:00.000Z",
      "organization": null
    }
  ]
}
```

---

### Get a chatbot
```
GET /api/chatbots/:id
```
Returns a single chatbot. The user must be the owner or an organization member.

---

### Create a chatbot (with document upload)
```
POST /api/upload
Content-Type: multipart/form-data

name=Acme Support Bot
organizationId=<optional-org-id>
file=<binary>   (repeat for multiple files)
```
Processes all uploaded files through the RAG pipeline synchronously before responding.

**Response**
```json
{
  "success": true,
  "chatbot": { "id": "uuid", "name": "Acme Support Bot", ... }
}
```

---

### Update chatbot settings
```
PUT /api/chatbots/:id
Content-Type: application/json

{
  "name": "New Name",
  "welcomeMessage": "Hi there!",
  "suggestedQuestions": ["Question 1", "Question 2"]
}
```
All fields are optional. Only provided fields are updated.

---

### Replace chatbot documents
```
PUT /api/chatbots/:id/file
Content-Type: multipart/form-data

file=<binary>   (repeat for multiple files)
```
Processes new files and adds them to the existing knowledge base. Does **not** delete existing documents.

---

### Delete a chatbot
```
DELETE /api/chatbots/:id
```
Deletes the chatbot, all its conversations, and all its messages. Only the chatbot owner or an organization owner can delete.

---

## Documents

### List documents
```
GET /api/chatbots/:chatbotId/documents
```

**Response**
```json
{
  "success": true,
  "documents": [
    {
      "id": "uuid",
      "chatbotId": "uuid",
      "name": "faq.pdf",
      "mimeType": "application/pdf",
      "status": "ready",
      "chunkCount": 42,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

---

### Delete a document
```
DELETE /api/chatbots/:chatbotId/documents/:documentId
```
Deletes the document record and all its embedded chunks. Requires owner or admin role.

---

## Chat (Public)

The chat endpoint is **public** — no authentication required. It is intended to be called directly by the embedded widget.

### Send a message
```
POST /api/chat/:chatbotId
Content-Type: application/json

{
  "message": "What is your return policy?",
  "conversationId": "<optional — omit to start a new conversation>"
}
```

**Response**: Server-Sent Events stream (`Content-Type: text/event-stream`).

Each event is a JSON object on a `data:` line:

| Field | Type | When present |
|---|---|---|
| `chunk` | `string` | Each streamed token from Gemini |
| `done` | `boolean` | Final event; always `true` |
| `conversationId` | `string` | On the final event; use this for subsequent messages |
| `tokensUsed` | `number` | On the final event |
| `mode` | `"ai"` \| `"human"` | On the final event |
| `error` | `string` | If an error occurred |

**Example stream:**
```
data: {"chunk":"The","done":false}

data: {"chunk":" return","done":false}

data: {"chunk":" policy","done":false}

data: {"done":true,"tokensUsed":120,"conversationId":"uuid","mode":"ai"}
```

---

### Get chatbot config (public)
```
GET /api/public/chatbots/:chatbotId
```
Returns name, welcome message, and suggested questions. Used by the widget on startup.

**Response**
```json
{
  "chatbot": {
    "id": "uuid",
    "name": "Acme Support Bot",
    "welcomeMessage": "Hello!",
    "suggestedQuestions": ["What are your hours?"]
  }
}
```

---

### Get conversation messages (public)
```
GET /api/public/conversations/:conversationId/messages
```
Returns all messages in a conversation, normalized for the widget. Used by the widget's polling loop.

**Response**
```json
{
  "messages": [
    {
      "id": "uuid",
      "role": "user",
      "actualRole": "user",
      "content": "What is your return policy?",
      "createdAt": "...",
      "senderName": null
    },
    {
      "id": "uuid",
      "role": "assistant",
      "actualRole": "model",
      "content": "You can return items within 30 days.",
      "createdAt": "...",
      "senderName": null
    }
  ],
  "conversation": {
    "id": "uuid",
    "mode": "ai",
    "status": "open",
    "chatbotId": "uuid",
    "welcomeMessage": "Hello!"
  }
}
```

`role` is normalized to `"user"` or `"assistant"` for widget rendering. `actualRole` is the raw DB value: `"user"`, `"model"`, or `"agent"`.

---

### Request human handoff (public)
```
POST /api/public/conversations/:conversationId/request-human
```
Sets `mode = 'human'` and inserts a system transfer message. No request body required.

---

## Conversations (Authenticated)

### List conversations for a chatbot
```
GET /api/chatbots/:chatbotId/conversations
```

**Response**
```json
{
  "conversations": [
    {
      "id": "uuid",
      "title": "User inquiry about pricing",
      "mode": "ai",
      "status": "open",
      "assignedTo": { "id": "uuid", "name": "Alice", "email": "alice@example.com" },
      "_count": { "messages": 6 },
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

---

### Get messages in a conversation
```
GET /api/conversations/:conversationId/messages
```

**Response**
```json
{
  "messages": [...],
  "conversation": { "id": "uuid", "mode": "ai", "status": "open", ... }
}
```

---

### Create a conversation
```
POST /api/chatbots/:chatbotId/conversations
```
Creates an empty conversation in `ai` mode. Useful for the Playground tab.

---

### Delete a conversation
```
DELETE /api/conversations/:conversationId
```

---

### Send an agent message
```
POST /api/conversations/:conversationId/agent-message
Content-Type: application/json

{ "content": "Hi, let me help you with that." }
```
Inserts an `agent`-role message with the authenticated user's name as `senderName`. Automatically sets `mode = 'human'` and assigns the conversation to the sender if unassigned.

---

### Assign a conversation
```
PUT /api/conversations/:conversationId/assign
Content-Type: application/json

{ "assignedToId": "user-uuid" }
```
Pass `null` to unassign.

---

### Update conversation mode
```
PUT /api/conversations/:conversationId/mode
Content-Type: application/json

{ "mode": "ai" }
```
Valid values: `"ai"` or `"human"`.

---

### Update conversation status
```
PUT /api/conversations/:conversationId/status
Content-Type: application/json

{ "status": "closed" }
```
Valid values: `"open"` or `"closed"`.

---

## Analytics

### Get chatbot analytics
```
GET /api/chatbots/:chatbotId/analytics
```

**Response**
```json
{
  "tokenUsageData": [
    { "time": "2025-05-01", "value": 4200 },
    { "time": "2025-05-02", "value": 8100 }
  ],
  "totalTokens": 12300,
  "totalMessages": 38,
  "totalConversations": 7,
  "userMessages": 19,
  "modelMessages": 19,
  "avgTokensPerMessage": 647,
  "avgMessagesPerConversation": 5,
  "lastActivity": "2025-05-02T14:32:00.000Z",
  "messageCount": 19
}
```

`tokenUsageData` is sorted ascending by date and is suitable for direct use in a time-series chart.

---

## Organizations

### Create an organization
```
POST /api/organizations
Content-Type: application/json

{ "name": "Acme Support Team" }
```

**Response**
```json
{
  "success": true,
  "organization": {
    "id": "uuid",
    "name": "Acme Support Team",
    "inviteCode": "A3B9KZ",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

### List user's organizations
```
GET /api/organizations
```
Returns all organizations the authenticated user belongs to, with `myRole` attached.

---

### Join an organization
```
POST /api/organizations/join
Content-Type: application/json

{ "inviteCode": "A3B9KZ" }
```
Joins as `agent` role. Returns the organization object and `role`.

---

### List organization members
```
GET /api/organizations/:organizationId/members
```

---

### Link chatbot to an organization
```
PUT /api/chatbots/:chatbotId/organization
Content-Type: application/json

{ "organizationId": "org-uuid" }
```
Pass `null` to unlink.

---

## Error responses

All endpoints return errors in the same shape:

```json
{ "error": "Human-readable error message" }
```

| HTTP status | Meaning |
|---|---|
| `400` | Bad request — missing or invalid body fields |
| `401` | Unauthenticated — no valid session |
| `403` | Forbidden — authenticated but lacks permission |
| `404` | Resource not found |
| `500` | Internal server error |
