---
title: Embedding the Chat Widget
description: Learn how to embed and customize the RAGChat widget using HTML, configure window sizes, adjust frosted glass blur, and style chat bubbles within the Shadow DOM.
---

# Embedding the Widget

The RAGChat widget is a self-contained Preact application compiled to a single JavaScript file. It renders inside a Shadow DOM so its styles never conflict with your host page.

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
| `teaserEnabled` | `boolean` | No | Overrides the welcome teaser bubble setting (default: dashboard setting or `true`) |
| `teaserTitle` | `string` | No | Overrides the greeting title inside the closed welcome bubble teaser |
| `teaserSubtitle` | `string` | No | Overrides the description tagline inside the closed welcome bubble teaser |

## Visual Customization (Theme Overrides)

The RAGChat widget supports highly customizable visual overrides via the `window.ragchatConfig.theme` property. These settings style elements rendered within the Shadow DOM securely:

```html
<script>
  window.ragchatConfig = {
    chatbotId: "YOUR_CHATBOT_ID",
    apiHost:   "https://api.ragchat.app",
    theme: {
      primaryColor: "#059669",          // Brand accent (emerald)
      toggleBg: "#065f46",              // Launcher button background
      windowRadius: "24px",             // Roundness of main window
      bubbleRadius: "16px",             // Roundness of message bubbles
      backdropBlur: "12px",             // Frosted glass blur amount
      userBubbleBg: "#065f46",          // User message bubble background
      botBubbleBg: "#f0fdf4",           // AI message bubble background
      welcomeTitle: "Greetings!",       // Override welcome greeting title
      welcomeSubtitle: "Ask us anything.", // Override welcome description
      position: "left",                 // Widget position: 'left' or 'right'
      bottomOffset: "24px",             // Screen spacing from bottom
      sideOffset: "24px"                // Screen spacing from side
    }
  };
</script>
<script src="https://cdn.ragchat.app/widget.js" async></script>
```

### Theme configuration fields

All theme fields are optional. The widget falls back to RAGChat premium defaults if options are omitted.

| Field | Type | Default | Description |
|---|---|---|---|
| `primaryColor` | `string` | `#2563eb` | Brand accent color used for send buttons, badges, typing animations, and focus rings |
| `primaryHoverColor` | `string` | Calculated | Hover background state color for primary visual accents |
| `primaryGlowColor` | `string` | Calculated | Box shadow highlights surrounding focus rings |
| `toggleBg` | `string` | `#09090b` | Background color of the floating launcher button |
| `toggleIconColor` | `string` | `#ffffff` | Color of the icon inside the launcher and header elements |
| `toggleBgHover` | `string` | `#27272a` | Hover state background of the launcher button |
| `windowBg` | `string` | `rgba(255, 255, 255, 0.95)` | Body background of the main chat window card |
| `windowBorderColor` | `string` | `rgba(228, 228, 231, 0.8)` | Border outline surrounding the chat window card |
| `windowRadius` | `string` | `32px` | Curve border radius for the main chat window card |
| `bubbleRadius` | `string` | `20px` | Curve border radius for all message speech bubbles |
| `backdropBlur` | `string` | `16px` | Frosted glass backdrop blur radius filter amount |
| `userBubbleBg` | `string` | `#09090b` | Speech bubble background color for user messages |
| `userBubbleTextColor` | `string` | `#ffffff` | Text font color for user message bubbles |
| `botBubbleBg` | `string` | `#ffffff` | Speech bubble background color for AI assistant messages |
| `botBubbleTextColor` | `string` | `#3f3f46` | Text font color for AI assistant message bubbles |
| `botBubbleBorderColor` | `string` | `#f4f4f5` | Outline border around AI assistant speech bubbles |
| `headerBg` | `string` | `transparent` | Background fill for the chat header area |
| `headerTextColor` | `string` | `#09090b` | Text title and subtitle color for the chat header |
| `headerBorderColor` | `string` | `#f4f4f5` | Divider boundary below the chat header |
| `welcomeTitle` | `string` | Dynamic | Custom welcome card greeting title |
| `welcomeSubtitle` | `string` | Dynamic | Custom welcome card description tagline |
| `width` | `string` | `380px` | Overall viewport width of the chat window card |
| `height` | `string` | `600px` | Overall viewport height of the chat window card |
| `position` | `string` | `right` | Corner placement alignment (accepts `left` or `right`) |
| `bottomOffset` | `string` | `24px` | Spacing from the bottom browser viewport limit |
| `sideOffset` | `string` | `24px` | Spacing from the left or right browser viewport limit |

## How the widget works

1. On load, the widget fetches `GET /api/public/chatbots/:chatbotId` to retrieve the chatbot name, welcome message, and suggested questions.
2. It checks `localStorage` for a saved conversation ID (`ragchat_conv_<chatbotId>`). If one exists, it loads the full message history.
3. When the user sends a message, the widget posts to `POST /api/chat/:chatbotId` and reads the response as a Server-Sent Events stream, appending each `chunk` token to the message bubble in real time.
4. While the chat window is open, the widget polls `GET /api/public/conversations/:id/messages` every 2.5 seconds to pick up replies sent by a live agent.

## localStorage keys

The widget persists conversation state in `localStorage` so sessions survive page reloads.

| Key | Purpose |
|---|---|
| `ragchat_conv_<chatbotId>` | Active conversation ID |
| `ragchat_session_id_<chatbotId>` | Alias for the conversation ID (kept in sync) |
| `ragchat_unread_<chatbotId>` | Unread assistant message count shown on the badge |
| `ragchat_last_read_<chatbotId>` | ID of the last message the user has seen |
| `ragchat_teaser_closed_<chatbotId>` | Boolean flag (`true`) indicating the closed welcome teaser bubble has been dismissed by the user |

To programmatically clear a user's session (e.g., on logout), remove all five keys for the relevant `chatbotId`.

## Shadow DOM isolation

The widget container is a `div` with `position: fixed; bottom: 0; right: 0; z-index: 99999` appended to `<body>`. A Shadow DOM is attached to this container, so all widget CSS is scoped and will not leak into or be overridden by your page styles.

## Conversation modes

The widget displays a visual indicator of the current conversation mode:

| Mode | Badge | Behaviour |
|---|---|---|
| `ai` | Purple dot — *AI Assistant* | Messages are answered by Gemini via the RAG pipeline |
| `human` | Green dot — *Live Agent* | Messages are routed to a human agent; the widget polls for replies |

Users can trigger human handoff by clicking **Talk to a human** or by typing a keyword such as "human", "agent", "support", "live chat", or "speak to someone".

## Resetting a conversation

A reset button (circular arrow icon) appears in the widget header once a conversation exists. Clicking it clears all four `localStorage` keys and resets the widget to its initial state. Conversation history on the server is not deleted.
