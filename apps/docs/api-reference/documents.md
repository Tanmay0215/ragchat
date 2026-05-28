---
title: Documents API Reference
description: Upload, parse, chunk, and delete knowledge base documents programmatically. Track indexing status and vector sync operations via API.
---

# Documents API

Endpoints for managing the knowledge base documents attached to a chatbot.

## List documents
```http
GET /chatbots/:chatbotId/documents
```

**Response**
```json
{
  "success": true,
  "documents": [
    {
      "id": "uuid",
      "chatbotId": "uuid",
      "name": "faq.pdf",
      "mimeType": "application/pdf",
      "status": "ready",
      "isPublicArticle": false,
      "chunkCount": 42,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

## Update document public status
```http
PUT /chatbots/:chatbotId/documents/:documentId/public
```

Set a document to be accessible as a public article in the widget.

**Request Body**
```json
{
  "isPublicArticle": true
}
```

**Response**
```json
{
  "success": true
}
```

## Delete a document
```http
DELETE /chatbots/:chatbotId/documents/:documentId
```
Deletes the document record and all its embedded chunks. Requires owner or admin role.
