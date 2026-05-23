import { GoogleGenAI } from "@google/genai";
import { db } from '../db';
import * as schema from '../db/schema';
import { eq, sql } from 'drizzle-orm';
import fs from 'fs';
import dotenv from 'dotenv';
import * as cheerio from 'cheerio';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

async function parseDocument(filePath: string, mimeType: string): Promise<string> {
  if (mimeType === 'application/pdf' || filePath.toLowerCase().endsWith('.pdf')) {
    const { PDFParse } = require('pdf-parse');
    const buffer = fs.readFileSync(filePath);
    const parser = new PDFParse({ data: buffer });
    try {
      const data = await parser.getText();
      return data.text as string;
    } finally {
      await parser.destroy();
    }
  }
  return fs.readFileSync(filePath, 'utf-8');
}

function chunkText(text: string, chunkSize = 800, overlap = 100): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  const chunks: string[] = [];
  let start = 0;
  while (start < normalized.length) {
    const end = Math.min(start + chunkSize, normalized.length);
    const chunk = normalized.slice(start, end).trim();
    if (chunk.length > 50) chunks.push(chunk);
    if (end === normalized.length) break;
    start += chunkSize - overlap;
  }
  return chunks;
}

async function embedBatch(texts: string[]): Promise<number[][]> {
  // 5 concurrent requests to stay within rate limits
  const results: number[][] = [];
  for (let i = 0; i < texts.length; i += 5) {
    const batch = texts.slice(i, i + 5);
    const batchResults = await Promise.all(
      batch.map(async (text) => {
        const res = await ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: text,
          config: {
            outputDimensionality: 768,
          }
        });
        return (res.embeddings?.[0]?.values as number[]) ?? [];
      })
    );
    results.push(...batchResults);
  }
  return results;
}

export async function processDocument(
  chatbotId: string,
  filePath: string,
  mimeType: string,
  fileName: string
): Promise<string> {
  const [doc] = await db.insert(schema.document).values({
    chatbotId,
    name: fileName,
    mimeType,
    status: 'processing',
  }).returning();

  try {
    const rawText = await parseDocument(filePath, mimeType);
    if (!rawText || rawText.trim().length === 0) {
      throw new Error('No text could be extracted from the document');
    }

    const chunks = chunkText(rawText);
    const embeddings = await embedBatch(chunks);

    // Insert in batches of 100
    const chunkValues = chunks.map((content, i) => ({
      documentId: doc.id,
      chatbotId,
      content,
      chunkIndex: i,
      embedding: embeddings[i] ?? [],
    }));

    for (let i = 0; i < chunkValues.length; i += 100) {
      await db.insert(schema.documentChunk).values(chunkValues.slice(i, i + 100));
    }

    await db.update(schema.document)
      .set({ 
        status: 'ready', 
        chunkCount: chunks.length, 
        content: rawText,
        updatedAt: new Date() 
      })
      .where(eq(schema.document.id, doc.id));

    return doc.id;
  } catch (error) {
    await db.update(schema.document)
      .set({ status: 'error', updatedAt: new Date() })
      .where(eq(schema.document.id, doc.id));
    throw error;
  }
}

export async function processLink(
  chatbotId: string,
  url: string
): Promise<string> {
  const [doc] = await db.insert(schema.document).values({
    chatbotId,
    name: url,
    mimeType: 'text/html',
    status: 'processing',
  }).returning();

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }
    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove script and style elements
    $('script, style, noscript, iframe, img, svg, video, audio').remove();

    const title = $('title').text().trim();
    const rawText = $('body').text();

    if (!rawText || rawText.trim().length === 0) {
      throw new Error('No text could be extracted from the URL');
    }

    const chunks = chunkText(rawText);
    const embeddings = await embedBatch(chunks);

    const chunkValues = chunks.map((content, i) => ({
      documentId: doc.id,
      chatbotId,
      content,
      chunkIndex: i,
      embedding: embeddings[i] ?? [],
    }));

    for (let i = 0; i < chunkValues.length; i += 100) {
      await db.insert(schema.documentChunk).values(chunkValues.slice(i, i + 100));
    }

    await db.update(schema.document)
      .set({ 
        name: title || url,
        status: 'ready', 
        chunkCount: chunks.length, 
        content: rawText,
        updatedAt: new Date() 
      })
      .where(eq(schema.document.id, doc.id));

    return doc.id;
  } catch (error) {
    await db.update(schema.document)
      .set({ status: 'error', updatedAt: new Date() })
      .where(eq(schema.document.id, doc.id));
    throw error;
  }
}

export async function retrieveContext(
  chatbotId: string,
  query: string,
  topK = 5
): Promise<string[]> {
  const res = await ai.models.embedContent({
    model: 'gemini-embedding-2',
    contents: query,
    config: {
      outputDimensionality: 768,
    }
  });
  const queryEmbedding = (res.embeddings?.[0]?.values as number[]) ?? [];
  if (queryEmbedding.length === 0) return [];

  const embeddingLiteral = `[${queryEmbedding.join(',')}]`;

  const rows = await db.execute(
    sql`SELECT content, 1 - (embedding <=> CAST(${embeddingLiteral} AS vector)) AS similarity
        FROM "DocumentChunk"
        WHERE "chatbotId" = ${chatbotId}
        ORDER BY embedding <=> CAST(${embeddingLiteral} AS vector)
        LIMIT ${topK}`
  );

  return (rows as any[])
    .filter((r: any) => parseFloat(r.similarity) > 0.3)
    .map((r: any) => r.content as string);
}

export async function chatbotHasDocuments(chatbotId: string): Promise<boolean> {
  const doc = await db.query.document.findFirst({
    where: eq(schema.document.chatbotId, chatbotId),
    columns: { id: true, status: true },
  });
  return !!doc && doc.status === 'ready';
}
