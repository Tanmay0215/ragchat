---
title: Analytics API Reference
description: Fetch token usage statistics, ticket deflection rates, and message volume graphs programmatically via the RAGChat API.
---

# Analytics API

Endpoints for fetching usage and token analytics.

## Get chatbot analytics
```http
GET /chatbots/:chatbotId/analytics
```

**Response**
```json
{
  "tokenUsageData": [
    { "time": "2025-05-01", "value": 4200 },
    { "time": "2025-05-02", "value": 8100 }
  ],
  "totalTokens": 12300,
  "totalMessages": 38,
  "totalConversations": 7,
  "userMessages": 19,
  "modelMessages": 19,
  "avgTokensPerMessage": 647,
  "avgMessagesPerConversation": 5,
  "lastActivity": "2025-05-02T14:32:00.000Z",
  "messageCount": 19
}
```

`tokenUsageData` is sorted ascending by date and is suitable for direct use in a time-series chart.
