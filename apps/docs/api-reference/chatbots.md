---
title: Chatbots API Reference
description: Retrieve, create, update, and delete chatbots programmatically. Manage widget theme configurations and custom welcome settings via the RAGChat API.
---

# Chatbots API

Endpoints for managing chatbot configurations and their core settings.

## List chatbots
```http
GET /chatbots
```
Returns all chatbots owned by or shared with the authenticated user.

**Response**
```json
{
  "chatbots": [
    {
      "id": "uuid",
      "name": "Acme Support Bot",
      "welcomeMessage": "Hello! How can I help?",
      "suggestedQuestions": ["What is your return policy?"],
      "organizationId": null,
      "createdAt": "2025-05-01T10:00:00.000Z",
      "updatedAt": "2025-05-01T10:00:00.000Z",
      "organization": null
    }
  ]
}
```

## Get a chatbot
```http
GET /chatbots/:id
```
Returns a single chatbot. The user must be the owner or an organization member.

## Create a chatbot (with document upload)
```http
POST /upload
Content-Type: multipart/form-data

name=Acme Support Bot
organizationId=<optional-org-id>
file=<binary>   (repeat for multiple files)
```
Processes all uploaded files through the RAG pipeline synchronously before responding.

**Response**
```json
{
  "success": true,
  "chatbot": { "id": "uuid", "name": "Acme Support Bot", ... }
}
```

## Update chatbot settings
```http
PUT /chatbots/:id
Content-Type: application/json

{
  "name": "New Name",
  "welcomeMessage": "Hi there!",
  "suggestedQuestions": ["Question 1", "Question 2"]
}
```
All fields are optional. Only provided fields are updated.

## Replace chatbot documents
```http
PUT /chatbots/:id/file
Content-Type: multipart/form-data

file=<binary>   (repeat for multiple files)
```
Processes new files and adds them to the existing knowledge base. Does **not** delete existing documents.

## Delete a chatbot
```http
DELETE /chatbots/:id
```
Deletes the chatbot, all its conversations, and all its messages. Only the chatbot owner or an organization owner can delete.
