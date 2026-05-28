---
title: Conversations API Reference
description: Manage historical conversation logs, query messages, and track user sessions across different chatbots via the RAGChat API.
---

# Conversations API (Authenticated)

Endpoints for managing inbox conversations and agent responses.

## List conversations for a chatbot
```http
GET /chatbots/:chatbotId/conversations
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

## Get messages in a conversation
```http
GET /conversations/:conversationId/messages
```

**Response**
```json
{
  "messages": [...],
  "conversation": { "id": "uuid", "mode": "ai", "status": "open", ... }
}
```

## Create a conversation
```http
POST /chatbots/:chatbotId/conversations
```
Creates an empty conversation in `ai` mode. Useful for the Playground tab.

## Delete a conversation
```http
DELETE /conversations/:conversationId
```

## Send an agent message
```http
POST /conversations/:conversationId/agent-message
Content-Type: application/json

{ "content": "Hi, let me help you with that." }
```
Inserts an `agent`-role message with the authenticated user's name as `senderName`. Automatically sets `mode = 'human'` and assigns the conversation to the sender if unassigned.

## Assign a conversation
```http
PUT /conversations/:conversationId/assign
Content-Type: application/json

{ "assignedToId": "user-uuid" }
```
Pass `null` to unassign.

## Update conversation mode
```http
PUT /conversations/:conversationId/mode
Content-Type: application/json

{ "mode": "ai" }
```
Valid values: `"ai"` or `"human"`.

## Update conversation status
```http
PUT /conversations/:conversationId/status
Content-Type: application/json

{ "status": "closed" }
```
Valid values: `"open"` or `"closed"`.
