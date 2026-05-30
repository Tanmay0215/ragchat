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

function chunkText(text: string, maxChunkSize = 800, overlap = 150): string[] {
  // Normalize double spaces but preserve newlines
  const normalized = text.replace(/[ \t]+/g, ' ').trim();
  const separators = ["\n\n", "\n", ". ", " ", ""];
  
  function split(content: string, currentSeparatorIndex: number): string[] {
    if (content.length <= maxChunkSize) {
      return [content];
    }
    
    if (currentSeparatorIndex >= separators.length) {
      const result: string[] = [];
      let start = 0;
      while (start < content.length) {
        result.push(content.slice(start, start + maxChunkSize));
        start += maxChunkSize - overlap;
      }
      return result;
    }
    
    const separator = separators[currentSeparatorIndex];
    const parts = content.split(separator);
    const result: string[] = [];
    let currentChunk = "";
    
    for (const part of parts) {
      const partWithSeparator = currentChunk.length > 0 ? separator + part : part;
      
      if ((currentChunk + partWithSeparator).length <= maxChunkSize) {
        currentChunk += partWithSeparator;
      } else {
        if (currentChunk.trim().length > 50) {
          result.push(currentChunk.trim());
        }
        
        if (overlap > 0 && currentChunk.length > overlap) {
          const overlapStart = Math.max(0, currentChunk.length - overlap);
          const lastSeparatorPos = currentChunk.indexOf(separator, overlapStart);
          const overlapContent = lastSeparatorPos !== -1 
            ? currentChunk.slice(lastSeparatorPos + separator.length) 
            : currentChunk.slice(overlapStart);
            
          currentChunk = overlapContent + separator + part;
        } else {
          currentChunk = part;
        }
      }
    }
    
    if (currentChunk.trim().length > 50) {
      result.push(currentChunk.trim());
    }
    
    if (result.length === 1 && result[0] === content) {
      return split(content, currentSeparatorIndex + 1);
    }
    
    const finalChunks: string[] = [];
    for (const chunk of result) {
      if (chunk.length > maxChunkSize) {
        finalChunks.push(...split(chunk, currentSeparatorIndex + 1));
      } else {
        finalChunks.push(chunk);
      }
    }
    
    return finalChunks;
  }
  
  return split(normalized, 0);
}

async function embedWithRetry(text: string, retries = 5, delay = 500): Promise<number[]> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: text,
        config: {
          outputDimensionality: 768,
        }
      });
      const values = (res.embeddings?.[0]?.values as number[]) ?? [];
      if (values.length > 0) return values;
      throw new Error("Empty embedding returned");
    } catch (error: any) {
      const isRateLimit = error.status === 429 || error.message?.includes('429') || error.message?.includes('Quota');
      if (attempt === retries || !isRateLimit) {
        throw error;
      }
      const backoff = delay * Math.pow(2, attempt) + Math.random() * 200;
      console.warn(`Embedding rate limited (attempt ${attempt}/${retries}). Retrying in ${Math.round(backoff)}ms...`);
      await new Promise(resolve => setTimeout(resolve, backoff));
    }
  }
  return [];
}

async function embedBatch(texts: string[]): Promise<number[][]> {
  const results: number[][] = new Array(texts.length);
  const concurrencyLimit = 25; // Optimized concurrency pool
  
  for (let i = 0; i < texts.length; i += concurrencyLimit) {
    const slice = texts.slice(i, i + concurrencyLimit);
    const promises = slice.map(async (text, indexWithinSlice) => {
      const globalIndex = i + indexWithinSlice;
      results[globalIndex] = await embedWithRetry(text);
    });
    await Promise.all(promises);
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
      metadata: { sourceUrl: fileName }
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
      metadata: { sourceUrl: url }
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
