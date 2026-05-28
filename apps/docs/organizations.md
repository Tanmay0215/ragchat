---
title: Managing Organizations & Teams
description: Invite teammates, configure roles (owner, admin, agent), and set up shared workflows to scale your customer support operations smoothly.
---

# Organizations & Teams

Organizations let multiple users share access to a chatbot. A typical setup is one organization per company, with the chatbot owner as the `owner` and support agents as `agent` members.

## Roles

| Role | Permissions |
|---|---|
| `owner` | Full access: create/delete chatbots, upload/delete documents, manage members, assign conversations, send agent messages, delete organization |
| `admin` | Upload/delete documents, update chatbot settings, assign conversations, send agent messages |
| `agent` | View conversations, send agent messages, assign conversations |

The user who creates an organization is automatically assigned the `owner` role.

## Creating an organization

1. Open the **Organization** tab in the dashboard.
2. Click **Create Organization**.
3. Enter a name and confirm.

An **invite code** (6 characters, e.g. `A3B9KZ`) is generated automatically. Share this code with teammates.

Via the API:

```
POST /api/organizations
Content-Type: application/json

{ "name": "Acme Support Team" }
```

Response includes the organization object with `inviteCode`.

## Joining an organization

1. Open the **Organization** tab.
2. Click **Join Organization**.
3. Enter the invite code shared by the owner.

New members join with the `agent` role.

Via the API:

```
POST /api/organizations/join
Content-Type: application/json

{ "inviteCode": "A3B9KZ" }
```

## Viewing members

The **Organization** tab lists all members with their names, email addresses, and roles.

Via the API:

```
GET /api/organizations/:organizationId/members
```

Only organization members can fetch the member list.

## Linking a chatbot to an organization

A chatbot can be linked to one organization. Once linked, all organization members gain access to the chatbot according to their role.

```
PUT /api/chatbots/:chatbotId/organization
Content-Type: application/json

{ "organizationId": "org-uuid-here" }
```

To unlink:

```
PUT /api/chatbots/:chatbotId/organization
Content-Type: application/json

{ "organizationId": null }
```

Only the chatbot's creator (the `userId` owner) can link or unlink an organization.

## Creating a chatbot scoped to an organization

When creating a chatbot via `POST /api/upload`, pass an `organizationId` in the form body. The chatbot is immediately accessible to all organization members.

```
POST /api/upload
Content-Type: multipart/form-data

name=Acme Support Bot
organizationId=org-uuid-here
file=<binary>
```

The requesting user must already be a member of the specified organization.
