---
title: API Authentication Guide
description: Understand security schemas, API keys, and authorization protocols for invoking RAGChat endpoints securely from backend services.
---

# Authentication API

All authenticated endpoints require a valid session cookie set by `better-auth`. Pass it in the `Cookie` header or rely on the browser's automatic cookie handling from the same origin.

## Sign up
```http
POST /api/auth/sign-up/email
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secret",
  "name": "Alice"
}
```

## Sign in
```http
POST /api/auth/sign-in/email
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secret"
}
```

## Sign out
```http
POST /api/auth/sign-out
```

Auth routes are handled by `better-auth` at `/api/auth/*`. See the [better-auth documentation](https://better-auth.dev) for the full list of auth endpoints.
