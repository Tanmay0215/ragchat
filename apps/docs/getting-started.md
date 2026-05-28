---
title: Getting Started Guide
description: A step-by-step tutorial on how to turn your PDF, TXT, or Markdown documents into a live AI chat widget powered by Gemini in 5 minutes.
---

# Getting Started

This tutorial walks you from zero to a live AI chatbot embedded on a web page. It takes about 5 minutes.

## Prerequisites

- A web browser
- A PDF, TXT, or Markdown document you want the chatbot to answer questions about
- A web page you can edit (even a plain `index.html` works)

## Step 1 — Create an account

Go to `/signup` and register with an email address and password. No credit card is required.

After signup you are redirected to the dashboard.

## Step 2 — Create your first chatbot

When you first open the dashboard you see the **Setup Screen**. Fill in two fields:

| Field | Description |
|---|---|
| **Chatbot Operator Name** | The name shown in the chat header, e.g. `Acme Support Bot` |
| **Knowledge Base files** | One or more PDF / TXT / MD files, max 10 MB each |

Click **Activate Support Bot**. RAGChat will:

1. Upload your files.
2. Parse the text (PDF via `pdf-parse`, plain text otherwise).
3. Split the text into 800-character chunks with a 100-character overlap.
4. Embed every chunk using Gemini `gemini-embedding-2` (768 dimensions).
5. Store the vectors in Neon PostgreSQL with a pgvector HNSW index.

When the spinner stops you land on the chatbot dashboard.

## Step 3 — Embed on your site

Open the **Settings** tab. Under **Integrate Snippet Embed**, click **Copy**.

Paste the two-script snippet into any HTML page before the closing `</body>` tag:

```html
<script>
  window.ragchatConfig = {
    chatbotId: "YOUR_CHATBOT_ID",
    apiHost:   "https://your-api-host.com"
  };
</script>
<script src="https://cdn.ragchat.app/widget.js" async></script>
```

Reload the page. A chat bubble appears in the bottom-right corner. Click it and ask a question from your document.

> **That's it.** The widget streams answers from Gemini, grounded in the exact text from your document. No hallucinations about content outside the file.

## What's next

- [Add more documents to an existing chatbot](./knowledge-base.md)
- [Configure welcome message and suggested questions](./knowledge-base.md#chatbot-settings)
- [Invite teammates and set up a live agent inbox](./organizations.md)
- [Customize the embed snippet](./embedding.md)
