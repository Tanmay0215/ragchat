---
title: Managing Your Knowledge Base
description: Discover how to upload, synchronize, and optimize knowledge base files for your AI chatbot, including parsing mechanisms and vector storage specifications.
---

# Knowledge Base

A chatbot's knowledge base is the set of documents it uses to answer questions. This guide covers uploading, managing, and deleting documents, as well as configuring chatbot settings that affect the widget experience.

## Supported file types

| Extension | MIME type | Notes |
|---|---|---|
| `.pdf` | `application/pdf` | Text is extracted with `pdf-parse`; scanned images are not supported |
| `.txt` | `text/plain` | Read as UTF-8 |
| `.md` | `text/markdown` | Read as UTF-8 |

Maximum file size: **10 MB per file**. Multiple files can be uploaded at once.

## Uploading documents

### On chatbot creation

When you create a new chatbot via the **Setup Screen**, files are required. After the form is submitted, each file is processed synchronously before the dashboard loads.

### Adding documents to an existing chatbot

Open the **Knowledge Base** tab in the dashboard. Click **Upload Document** and select one or more files. Each file is processed independently through the same pipeline:

1. **Parse** — Extract raw text from the file.
2. **Chunk** — Split into segments of up to 800 characters with 100-character overlap. Chunks shorter than 50 characters are discarded.
3. **Embed** — Generate a 768-dimensional embedding for each chunk using Gemini `gemini-embedding-2`. Embeddings are generated in parallel batches of 5 to respect rate limits.
4. **Store** — Insert chunk embeddings into the `DocumentChunk` table in Neon PostgreSQL. A `Document` record tracks the file's status (`processing` → `ready` or `error`) and chunk count.

## Document statuses

| Status | Meaning |
|---|---|
| `processing` | File has been uploaded; embedding pipeline is running |
| `ready` | All chunks are embedded and indexed; the chatbot can now use this document |
| `error` | Processing failed (e.g., empty file, parse error) |

Only `ready` documents are searched during retrieval. If a document shows `error`, delete it and re-upload.

## Public Articles vs Internal Knowledge

By default, uploaded documents are considered internal knowledge base context—meaning they are only accessed via vector retrieval when the AI formulates answers.

You can also mark specific documents as **Public Articles**. Public articles appear in the Chatbot Widget's "Articles" tab. This lets end users directly browse, read, and search through your knowledge material manually without necessarily asking the AI. 

To toggle the public status of a document, click the **Internal Only / Public Article** button next to a document in the Knowledge Base directory.

## Deleting a document

In the **Knowledge Base** tab, click the delete icon next to any document. This removes the `Document` record and all associated `DocumentChunk` rows (including their embeddings). The chatbot will immediately stop using that document's content.

To delete a document via the API:

```
DELETE /api/chatbots/:chatbotId/documents/:documentId
```

Authorization: the authenticated user must be the chatbot owner or an organization admin.

## How retrieval works

When a user sends a message the system checks whether it is a "simple" message (short greeting, thank you, etc.). If it is not simple:

1. The query is embedded with `gemini-embedding-2`.
2. The embedding is compared against all `DocumentChunk` rows for that chatbot using cosine distance (`<=>` operator via pgvector HNSW index).
3. The top-5 chunks with similarity > 0.3 are retrieved.
4. The retrieved chunks are passed as context to Gemini, which generates a streaming answer grounded in that context.

Simple messages (greetings, one-word questions) skip retrieval and are answered directly by Gemini to avoid unnecessary latency.

## Chatbot settings

Open the **Settings** tab to configure the chatbot profile. Changes take effect immediately after clicking **Save Profiles**.

### Chatbot name

Displayed in the inbox and analytics dashboards. Does not appear in the widget header (the widget always shows "Support Desk").

### Welcome message

The first message shown in the widget before a user sends anything. Defaults to `Hello! How can I help you today?`. The widget fetches this from the API at startup, so changes are reflected without re-deploying the snippet.

### Suggested questions

Up to 6 quick-question pills shown in the widget on the empty state. Each pill, when clicked, immediately submits that text as a user message. Useful for guiding users toward common queries.

To configure:
1. Click **Add Question** in the Settings tab.
2. Type the question text.
3. Click **Save Profiles**.

Empty question strings are filtered out and not shown in the widget.
