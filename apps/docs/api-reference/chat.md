---
title: Public Chat API Reference
description: Invoke public chat streams, send customer queries programmatically, and parse real-time Server-Sent Events (SSE) from Gemini.
---

# Chat API (Public)

The chat endpoint is **public** — no authentication required. It is intended to be called directly by the embedded widget.

## Send a message
```http
POST /chat/:chatbotId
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
```text
data: {"chunk":"The","done":false}

data: {"chunk":" return","done":false}

data: {"chunk":" policy","done":false}

data: {"done":true,"tokensUsed":120,"conversationId":"uuid","mode":"ai"}
```

## Get chatbot config (public)
```http
GET /public/chatbots/:chatbotId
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

## Get conversation messages (public)
```http
GET /public/conversations/:conversationId/messages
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

## Request human handoff (public)
```http
POST /public/conversations/:conversationId/request-human
```
Sets `mode = 'human'` and inserts a system transfer message. No request body required.
