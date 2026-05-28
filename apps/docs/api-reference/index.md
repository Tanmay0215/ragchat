---
title: RAGChat API Reference Overview
description: Access full REST API reference documentation for RAGChat. Authenticate requests, manage chatbots, documents, conversations, and fetch real-time analytics.
---

# API Reference

Welcome to the RAGChat API Reference. The API allows you to interact with all the features of your support bots programmatically.

Base URL: `http://localhost:3001` (dev) or your deployed API host.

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
| `429` | Rate limit exceeded |
| `500` | Internal server error |

## Endpoints

* [Authentication](/api-reference/authentication)
* [Chatbots](/api-reference/chatbots)
* [Documents](/api-reference/documents)
* [Conversations](/api-reference/conversations)
* [Chat (Public)](/api-reference/chat)
* [Analytics](/api-reference/analytics)
* [Organizations](/api-reference/organizations)
