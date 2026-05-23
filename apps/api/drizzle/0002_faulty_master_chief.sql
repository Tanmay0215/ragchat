ALTER TABLE "Document" ADD COLUMN "isPublicArticle" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "Document" ADD COLUMN "content" text;