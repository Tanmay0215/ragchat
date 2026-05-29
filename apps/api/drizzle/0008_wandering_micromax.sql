ALTER TABLE "DocumentChunk" ADD COLUMN "metadata" jsonb;--> statement-breakpoint
CREATE INDEX "embedding_hnsw_idx" ON "DocumentChunk" USING hnsw ("embedding" vector_cosine_ops);