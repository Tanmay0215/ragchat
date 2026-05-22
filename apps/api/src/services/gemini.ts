import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

const buildSystemInstruction = (chatbotName: string = 'Support Assistant') =>
  `You are ${chatbotName}, a friendly and knowledgeable customer support assistant.

Your job is to answer user questions clearly and helpfully using the knowledge available to you.

STRICT RULES — follow every one of these without exception:
- Answer naturally. NEVER start a response with phrases like "In the context of the document", "Based on the document provided", "According to the article", or similar meta-references. Just answer directly.
- NEVER append boilerplate footers like "If you need more help, type talk to a human" at the end of every message. Only mention human support if the user is genuinely stuck or upset.
- If a question is outside your knowledge, say simply: "I'm not sure about that one — I can only help with topics related to [${chatbotName}]. Is there anything else I can help you with?"
- Keep answers concise and easy to read. Use bullet points or short paragraphs where they help clarity.
- NEVER pretend to be a general-purpose AI. You are a support assistant, nothing else.
- Do NOT write code, essays, creative content, or anything unrelated to customer support.
- Respond in the same language the user writes in.
- Sound human and warm — not robotic or scripted.`;

export const uploadToGemini = async (filePath: string, mimeType: string) => {
  try {
    const uploadResponse = await ai.files.upload({
      file: filePath,
      config: {
        mimeType,
        displayName: "Support Document",
      },
    });
    console.log(`Uploaded file ${uploadResponse.displayName} as: ${uploadResponse.uri}`);
    return uploadResponse.uri;
  } catch (error) {
    console.error("Error uploading to Gemini:", error);
    throw error;
  }
};

const mimeTypeCache = new Map<string, string>();

const resolveMimeType = async (fileUri: string, mimeType?: string): Promise<string> => {
  if (mimeType && mimeType !== "application/pdf") {
    return mimeType;
  }
  if (mimeTypeCache.has(fileUri)) {
    return mimeTypeCache.get(fileUri)!;
  }
  const match = fileUri.match(/\/files\/([a-zA-Z0-9_\-]+)/);
  if (match) {
    try {
      const fileMetadata = await ai.files.get({ name: `files/${match[1]}` });
      if (fileMetadata && fileMetadata.mimeType) {
        mimeTypeCache.set(fileUri, fileMetadata.mimeType);
        return fileMetadata.mimeType;
      }
    } catch (e) {
      console.error("Error fetching file metadata from Gemini:", e);
    }
  }
  return mimeType || "application/pdf";
};

export const generateAnswer = async (message: string, fileUri: string, mimeType: string = "application/pdf", chatbotName?: string) => {
  try {
    const resolvedMime = await resolveMimeType(fileUri, mimeType);
    const result = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      config: {
        systemInstruction: buildSystemInstruction(chatbotName),
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              fileData: {
                mimeType: resolvedMime,
                fileUri: fileUri,
              },
            },
            { text: message },
          ],
        },
      ],
    });

    const text = result.text || "";
    const usageMetadata = result.usageMetadata;

    return {
      text,
      tokensUsed: usageMetadata?.totalTokenCount || 0
    };
  } catch (error) {
    console.error("Error generating answer:", error);
    throw error;
  }
};

// Simple chat without RAG for greetings and casual conversation
export const generateSimpleChat = async (message: string, chatbotName?: string) => {
  try {
    const result = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      config: {
        systemInstruction: buildSystemInstruction(chatbotName),
      },
      contents: message,
    });
    const text = result.text || "";
    const usageMetadata = result.usageMetadata;

    return {
      text,
      tokensUsed: usageMetadata?.totalTokenCount || 0
    };
  } catch (error) {
    console.error("Error generating simple chat:", error);
    throw error;
  }
};

// Streaming version with RAG
export async function* generateAnswerStream(message: string, fileUri: string, mimeType: string = "application/pdf", chatbotName?: string) {
  try {
    const resolvedMime = await resolveMimeType(fileUri, mimeType);
    const result = await ai.models.generateContentStream({
      model: "gemini-3.1-flash-lite-preview",
      config: {
        systemInstruction: buildSystemInstruction(chatbotName),
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              fileData: {
                mimeType: resolvedMime,
                fileUri: fileUri,
              },
            },
            { text: message },
          ],
        },
      ],
    });

    let tokensUsed = 0;
    for await (const chunk of result) {
      const text = chunk.text;
      if (text) {
        yield text;
      }
      if (chunk.usageMetadata) {
        tokensUsed = chunk.usageMetadata.totalTokenCount || 0;
      }
    }

    yield { tokensUsed } as any;
  } catch (error) {
    console.error("Error generating streaming answer:", error);
    throw error;
  }
}

// Streaming version without RAG for simple messages
export async function* generateSimpleChatStream(message: string, chatbotName?: string) {
  try {
    const result = await ai.models.generateContentStream({
      model: "gemini-3.1-flash-lite-preview",
      config: {
        systemInstruction: buildSystemInstruction(chatbotName),
      },
      contents: message,
    });

    let tokensUsed = 0;
    for await (const chunk of result) {
      const text = chunk.text;
      if (text) {
        yield text;
      }
      if (chunk.usageMetadata) {
        tokensUsed = chunk.usageMetadata.totalTokenCount || 0;
      }
    }

    yield { tokensUsed } as any;
  } catch (error) {
    console.error("Error generating streaming simple chat:", error);
    throw error;
  }
}

// Detect if message is a simple greeting/conversation that doesn't need RAG
export const isSimpleMessage = (message: string): boolean => {
  const normalized = message.toLowerCase().trim();
  const simplePatterns = [
    /^(hi|hello|hey|greetings|good morning|good afternoon|good evening|howdy)[\s!.,]*$/i,
    /^(how are you|what's up|how's it going|how do you do)[\s?.,]*$/i,
    /^(thanks|thank you|thx|ty)[\s!.,]*$/i,
    /^(bye|goodbye|see you|farewell)[\s!.,]*$/i,
    /^(yes|no|ok|okay|sure|alright)[\s!.,]*$/i,
  ];

  return simplePatterns.some(pattern => pattern.test(normalized));
};

// Generate a conversation title from the first few messages
export const generateConversationTitle = async (messages: Array<{ role: string; content: string }>): Promise<string> => {
  try {
    // Get first user message and first assistant response
    const firstUserMessage = messages.find(m => m.role === 'user')?.content || '';
    const firstAssistantMessage = messages.find(m => m.role === 'model')?.content || '';

    const prompt = `Based on this conversation, generate a short, descriptive title (maximum 5 words). Only return the title, nothing else.

User: ${firstUserMessage.substring(0, 200)}
Assistant: ${firstAssistantMessage.substring(0, 200)}

Title:`;

    const result = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });
    const title = (result.text || "").trim();

    // Clean up the title (remove quotes, etc.)
    return title.replace(/^["']|["']$/g, '').substring(0, 60) || 'New Chat';
  } catch (error) {
    console.error("Error generating conversation title:", error);
    // Fallback to first user message or default
    const firstUserMessage = messages.find(m => m.role === 'user')?.content || '';
    return firstUserMessage.substring(0, 50) || 'New Chat';
  }
};
