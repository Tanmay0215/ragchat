# Embedding the Widget

The RAGChat widget is a self-contained Preact application compiled to a single JavaScript file. It renders inside a Shadow DOM so its styles never conflict with your host page.

---

## Snippet format

```html
<script>
  window.ragchatConfig = {
    chatbotId: "YOUR_CHATBOT_ID",  // required
    apiHost:   "https://api.ragchat.app"  // required — no trailing slash
  };
</script>
<script src="https://cdn.ragchat.app/widget.js" async></script>
```

Both scripts must be present. The config object must be on `window.ragchatConfig` before the widget script runs. Because the widget script is `async`, the config object is polled every 100 ms until found, so order on the page does not matter in practice.

### Config fields

| Field | Type | Required | Description |
|---|---|---|---|
| `chatbotId` | `string` | Yes | The UUID of the chatbot, found in **Settings → Integrate Snippet Embed** |
| `apiHost` | `string` | Yes | Base URL of the RAGChat API, without a trailing slash |
| `welcomeMessage` | `string` | No | Overrides the welcome message set in the dashboard (dashboard value is preferred when available) |

---

## How the widget works

1. On load, the widget fetches `GET /api/public/chatbots/:chatbotId` to retrieve the chatbot name, welcome message, and suggested questions.
2. It checks `localStorage` for a saved conversation ID (`ragchat_conv_<chatbotId>`). If one exists, it loads the full message history.
3. When the user sends a message, the widget posts to `POST /api/chat/:chatbotId` and reads the response as a Server-Sent Events stream, appending each `chunk` token to the message bubble in real time.
4. While the chat window is open, the widget polls `GET /api/public/conversations/:id/messages` every 2.5 seconds to pick up replies sent by a live agent.

---

## localStorage keys

The widget persists conversation state in `localStorage` so sessions survive page reloads.

| Key | Purpose |
|---|---|
| `ragchat_conv_<chatbotId>` | Active conversation ID |
| `ragchat_session_id_<chatbotId>` | Alias for the conversation ID (kept in sync) |
| `ragchat_unread_<chatbotId>` | Unread assistant message count shown on the badge |
| `ragchat_last_read_<chatbotId>` | ID of the last message the user has seen |

To programmatically clear a user's session (e.g., on logout), remove all four keys for the relevant `chatbotId`.

---

## Shadow DOM isolation

The widget container is a `div` with `position: fixed; bottom: 0; right: 0; z-index: 99999` appended to `<body>`. A Shadow DOM is attached to this container, so all widget CSS is scoped and will not leak into or be overridden by your page styles.

---

## Conversation modes

The widget displays a visual indicator of the current conversation mode:

| Mode | Badge | Behaviour |
|---|---|---|
| `ai` | Purple dot — *AI Assistant* | Messages are answered by Gemini via the RAG pipeline |
| `human` | Green dot — *Live Agent* | Messages are routed to a human agent; the widget polls for replies |

Users can trigger human handoff by clicking **Talk to a human** or by typing a keyword such as "human", "agent", "support", "live chat", or "speak to someone".

---

## Resetting a conversation

A reset button (circular arrow icon) appears in the widget header once a conversation exists. Clicking it clears all four `localStorage` keys and resets the widget to its initial state. Conversation history on the server is not deleted.

---

## Developing locally

When running the stack locally, use:

```html
<script>
  window.ragchatConfig = {
    chatbotId: "YOUR_CHATBOT_ID",
    apiHost:   "http://localhost:3001"
  };
</script>
<script src="http://localhost:5173/widget.js" async></script>
```

The widget dev server runs on port `5173` with Vite HMR.
