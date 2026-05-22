import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import dotenv from "dotenv";

dotenv.config();

const queryClient = postgres(process.env.DATABASE_URL as string);
export const db = drizzle(queryClient, { schema });

// Ensure pgvector extension exists (idempotent)
export async function ensureVectorExtension() {
  try {
    await queryClient`CREATE EXTENSION IF NOT EXISTS vector`;
    console.log("pgvector extension ready");
  } catch (e) {
    console.warn("Could not enable pgvector extension:", e);
  }
}
