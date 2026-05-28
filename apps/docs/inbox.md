---
title: Live Agent Inbox & Human Handoff
description: Configure human agent handoff in RAGChat and manage conversation escalation inside the live inbox to answer complex user queries in real time.
---

# Live Agent Inbox

The inbox lets human agents view conversations, take over from the AI, send replies, and close threads. It works alongside the AI — the same conversation can start with the AI and be handed off to a person without any interruption to the user.

## Conversation model

Every chat session is a **conversation**. Conversations have two independent state fields:

| Field | Values | Default |
|---|---|---|
| `mode` | `ai` / `human` | `ai` |
| `status` | `open` / `closed` | `open` |

`mode` controls who answers new messages. `status` tracks whether the thread is resolved.

## How human handoff works

### Triggered by the user

The widget shows a **Talk to a human** button at the bottom of the chat when `mode === 'ai'`. Clicking it calls:

```
POST /api/public/conversations/:id/request-human
```

The server:
1. Sets `mode` to `human`.
2. Inserts a system message: *"Transferring you to a human operator. One of our agents will reply here shortly!"*

The widget polls every 2.5 seconds for new messages. When an agent replies, the message appears in the widget immediately.

### Triggered by message keyword

If the user types a message containing words like "human", "agent", "operator", "support", "live chat", or "speak to someone", the backend automatically switches `mode` to `human` mid-response. No button click is required.

### Triggered by an agent

An agent can force `mode` to `human` from the dashboard by clicking **Switch to Human Mode** in the conversation view, or by assigning the conversation to themselves (assignment automatically sets `mode = 'human'`).

## Sending an agent reply

To reply as an agent, open the conversation in the **Inbox** tab, type in the reply box, and press **Send**. This calls:

```
POST /api/conversations/:id/agent-message
Content-Type: application/json

{ "content": "Hi! Let me look into that for you." }
```

The agent's `name` (from their account) is stored as `senderName` on the message. In the widget, agent messages are displayed with a 🧑‍💼 icon and the agent's name above the bubble.

Sending an agent message automatically:
- Sets `mode` to `human`
- Sets `status` to `open`
- Assigns the conversation to the replying agent (if not already assigned)

## Assigning a conversation

Assigning claims the conversation for a specific agent.

```
PUT /api/conversations/:id/assign
Content-Type: application/json

{ "assignedToId": "user-uuid-here" }
```

To unassign:

```json
{ "assignedToId": null }
```

Assignment also sets `mode = 'human'` automatically.

## Switching mode back to AI

If the issue is resolved and you want the AI to resume answering:

```
PUT /api/conversations/:id/mode
Content-Type: application/json

{ "mode": "ai" }
```

The widget's mode badge updates on the next poll.

## Closing a conversation

```
PUT /api/conversations/:id/status
Content-Type: application/json

{ "status": "closed" }
```

In the widget, a `closed` conversation shows a notice: *"This conversation was marked as closed. Send a message to re-open."* The input field is still active — sending any message does not automatically reopen the conversation server-side, but agents can set `status` back to `open` manually.

## Filtering and viewing conversations

The **Inbox** tab in the dashboard lists all conversations for the selected chatbot, sorted by most recently updated. Each row shows:

- Conversation title (auto-generated from the first exchange)
- Mode badge (AI / Live Agent)
- Status badge (Open / Closed)
- Message count
- Assigned agent (if any)

Click a conversation to open the full message thread in the right panel.

## Playground tab

The **Playground** tab lets you test the chatbot as a user, from within the dashboard, without embedding it on a page. It opens a fresh AI-mode conversation using the same streaming endpoint as the widget.
