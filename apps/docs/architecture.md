# Architecture

This document explains how the system is structured, how the RAG pipeline works, and what the data model looks like.

---

## Monorepo layout

```
ragchat/
├── apps/
│   ├── api/       Express + TypeScript API server       (port 3001)
│   ├── web/       Next.js 16 App Router dashboard       (port 3000)
│   └── widget/    Preact + Vite embeddable chat widget  (port 5173)
├── package.json   Turborepo workspace root
└── turbo.json
```

`apps/api` and `apps/web` use `pnpm`. `apps/widget` uses `npm`. The root uses `pnpm workspaces` with Turborepo for orchestration.

---

## Tech stack

| Layer | Technology |
|---|---|
| API runtime | Node.js, Express, TypeScript |
| ORM | Drizzle ORM |
| Database | Neon (serverless PostgreSQL) + pgvector extension |
| Auth | better-auth (email/password, session cookies) |
| AI generation | Google Gemini (via `@google/genai`) |
| AI embeddings | Gemini `gemini-embedding-2`, 768 dimensions |
| PDF parsing | `pdf-parse` |
| Frontend | Next.js 16 (App Router), shadcn/ui, Tailwind CSS v4 |
| Widget | Preact, Vite, Shadow DOM |

---

## RAG pipeline

RAG stands for *Retrieval-Augmented Generation*. Instead of sending the whole document to Gemini on every message, the system pre-indexes the document into searchable vector embeddings and retrieves only the relevant passages at query time.

### Indexing (happens at upload time)

```
PDF / TXT / MD file
        │
        ▼
  parseDocument()       pdf-parse for PDF; fs.readFileSync for text
        │
        ▼
  chunkText()           800-char chunks, 100-char overlap, min 50 chars
        │
        ▼
  embedBatch()          gemini-embedding-2, 5 concurrent requests,
                        768-dimensional output vectors
        │
        ▼
  db.insert(DocumentChunk)   stored in Neon with pgvector HNSW index
```

### Retrieval (happens on every non-trivial user message)

```
User message
      │
      ▼
  embedContent()           embed query with gemini-embedding-2
      │
      ▼
  cosine similarity search  "embedding <=> query_vector" ORDER BY distance
  on DocumentChunk          filtered to similarity > 0.3, top 5 results
      │
      ▼
  context: string[]         up to 5 text passages
      │
      ▼
  generateAnswerStream()    Gemini generation with context injected into prompt
      │
      ▼
  SSE stream to client
```

The HNSW index (`pgvector`) makes the cosine search sub-millisecond for typical knowledge base sizes.

---

## Data model

### Core entities

```
User ──< OrganizationMember >── Organization
  │                                  │
  └──< Chatbot >─────────────────────┘ (optional link)
         │
         ├──< Document
         │        └──< DocumentChunk (embedding vector)
         │
         └──< Conversation
                  │
                  ├── assignedTo → User
                  └──< Message
                         └── sender → User
```

### Key fields

**Chatbot**
- `id` — UUID primary key; used as the widget's `chatbotId`
- `userId` — owner (creator)
- `organizationId` — optional; grants org members access
- `welcomeMessage` — shown in widget on empty state
- `suggestedQuestions` — JSONB array of question strings

**Document**
- `status` — `processing` | `ready` | `error`
- `chunkCount` — number of embedded chunks

**DocumentChunk**
- `embedding` — `vector(768)` column, HNSW indexed
- `chunkIndex` — position of this chunk in the original document

**Conversation**
- `mode` — `ai` (Gemini answers) | `human` (agent answers)
- `status` — `open` | `closed`
- `assignedToId` — the agent currently responsible

**Message**
- `role` — `user` | `model` | `agent`
- `tokensUsed` — populated only for `model` messages (Gemini usage)
- `senderName` — populated for `agent` messages; displayed in the widget

---

## Auth model

Authentication is managed by `better-auth`. The API exposes auth routes at `/api/auth/*` (proxied from Next.js at `/auth/*`). Sessions are stored in the `Session` table and validated on every protected request via the `requireAuth` middleware, which attaches `req.user` to the request.

Access control is checked at the route handler level:

- **Chatbot owner check** (`chatbot.userId === req.user.id`) — full access
- **Organization member check** — grants access based on role (`owner`, `admin`, `agent`)

Public endpoints (`/api/public/*` and `/api/chat/:id`) skip authentication entirely and are intended for the embedded widget.

---

## Widget isolation

The widget is compiled to a single `widget.js` file via Vite. At runtime it:

1. Creates a `div` with `position: fixed` in `<body>`.
2. Attaches a **Shadow DOM** to that div.
3. Injects all CSS into the shadow root (CSS-in-JS via `src/styles.ts`).
4. Renders the Preact `<App />` into the shadow root's mount point.

This guarantees zero CSS collision with any host page, regardless of the CSS framework in use.

---

## Streaming architecture

Chat responses use **Server-Sent Events** (SSE). The API sets `Content-Type: text/event-stream` and writes `data: <json>\n\n` for each chunk as Gemini yields tokens. The widget reads this with the `ReadableStream` API and updates the message bubble on every chunk, giving a typewriter effect.

For human-mode conversations, the widget switches from streaming to **polling** (`GET /api/public/conversations/:id/messages` every 2.5 seconds) to pick up agent replies.

---

## Local development

```bash
# Terminal 1 — API
cd apps/api && pnpm dev          # http://localhost:3001

# Terminal 2 — Web dashboard
cd apps/web && pnpm dev          # http://localhost:3000

# Terminal 3 — Widget dev server
cd apps/widget && npm run dev    # http://localhost:5173
```

**Environment variables required:**

`apps/api/.env`
```
DATABASE_URL=postgresql://...    # Neon connection string
GEMINI_API_KEY=...               # Google AI Studio API key
BETTER_AUTH_SECRET=...           # Random 32+ char string
```

`apps/web/.env`
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WIDGET_URL=http://localhost:5173
BETTER_AUTH_SECRET=...           # Must match API
BETTER_AUTH_URL=http://localhost:3001
```

**Database setup:**

The pgvector extension is enabled automatically when the API starts (`ensureVectorExtension()` in `src/db/index.ts`). To push the schema:

```bash
cd apps/api && pnpm exec drizzle-kit push
```
