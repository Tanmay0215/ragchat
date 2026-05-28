---
title: Organizations API Reference
description: Manage team workspace parameters, fetch member directory lists, and update subscription billing tiers programmatically.
---

# Organizations API

Endpoints for multi-tenant team management and access control.

## Create an organization
```http
POST /organizations
Content-Type: application/json

{ "name": "Acme Support Team" }
```

**Response**
```json
{
  "success": true,
  "organization": {
    "id": "uuid",
    "name": "Acme Support Team",
    "inviteCode": "A3B9KZ",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

## List user's organizations
```http
GET /organizations
```
Returns all organizations the authenticated user belongs to, with `myRole` attached.

## Join an organization
```http
POST /organizations/join
Content-Type: application/json

{ "inviteCode": "A3B9KZ" }
```
Joins as `agent` role. Returns the organization object and `role`.

## List organization members
```http
GET /organizations/:organizationId/members
```

## Link chatbot to an organization
```http
PUT /chatbots/:chatbotId/organization
Content-Type: application/json

{ "organizationId": "org-uuid" }
```
Pass `null` to unlink.
