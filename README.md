# RagChat Monorepo

RagChat is a monorepo for a document-grounded chat platform. It includes an API for ingestion and chat, a Next.js dashboard, an embeddable widget, a small browser SDK, a demo app, and product docs.

## Apps

- `apps/api` - Express + TypeScript API with Drizzle, Better Auth, Gemini, and document ingestion/RAG endpoints
- `apps/web` - Next.js dashboard for signup, onboarding, chatbot setup, inbox, analytics, and settings
- `apps/widget` - Preact embeddable chat widget
- `apps/sdk` - browser SDK that loads and controls the widget
- `apps/sdk-demo` - small demo app for testing the SDK locally
- `apps/docs` - VitePress documentation site

## Tech Stack

- `pnpm` workspaces
- `turbo` for monorepo tasks
- `Next.js` for the web app
- `Express` + `Drizzle ORM` for the API
- `PostgreSQL` for persistence
- `Gemini` for chat and embeddings
- `Preact` + `Vite` for the widget, SDK demo, and SDK packaging

## Getting Started

### Prerequisites

- Node.js 20+
- `pnpm` 11+
- PostgreSQL database
- Gemini API key
- Optional: Upstash Redis credentials for rate limiting

### Install

```bash
pnpm install
```

### Environment Variables

Create local env files for the apps you want to run.

`apps/api/.env`

```env
PORT=3001
DATABASE_URL=postgres://user:password@localhost:5432/ragchat
GEMINI_API_KEY=your_gemini_api_key
BETTER_AUTH_URL=http://localhost:3001
BETTER_AUTH_SECRET=change-this-secret
WEB_URL=http://localhost:3000
WIDGET_URL=http://localhost:5173
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

`apps/web/.env`

```env
NEXT_PUBLIC_WEB_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WIDGET_URL=http://localhost:5173
```

### Database

Generate or push the schema from the repo root:

```bash
pnpm db:generate
pnpm db:push
```

### Run Everything

```bash
pnpm dev
```

Common local ports:

- Web app: `http://localhost:3000`
- API: `http://localhost:3001`
- Widget dev server: `http://localhost:5173`
- Docs: `http://localhost:5174`
- SDK demo: `http://localhost:5175`

## Useful Commands

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm db:generate
pnpm db:push
```

You can also run an individual app:

```bash
pnpm --filter api dev
pnpm --filter web dev
pnpm --filter widget dev
pnpm --filter sdk-demo dev
pnpm --filter docs dev
```

## Embedding the Widget

The SDK and docs point to a simple browser embed flow:

```html
<script>
  window.ragchatConfig = {
    chatbotId: "YOUR_CHATBOT_ID",
    apiHost: "http://localhost:3001"
  };
</script>
<script src="https://cdn.ragchat.app/widget.js" async></script>
```

For local SDK development, see `apps/sdk` and `apps/sdk-demo`.

## Notes

- The API uses Better Auth routes at `/api/auth`.
- Chat responses and embeddings are powered by Gemini.
- Document ingestion supports PDF and text-based files.
