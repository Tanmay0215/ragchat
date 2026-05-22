CREATE TABLE "Document" (
	"id" text PRIMARY KEY NOT NULL,
	"chatbotId" text NOT NULL,
	"name" text NOT NULL,
	"mimeType" text NOT NULL,
	"status" text DEFAULT 'processing' NOT NULL,
	"chunkCount" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "DocumentChunk" (
	"id" text PRIMARY KEY NOT NULL,
	"documentId" text NOT NULL,
	"chatbotId" text NOT NULL,
	"content" text NOT NULL,
	"chunkIndex" integer NOT NULL,
	"embedding" vector(768),
	"createdAt" timestamp (3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "Chatbot" ADD COLUMN "suggestedQuestions" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "Document" ADD CONSTRAINT "Document_chatbotId_Chatbot_id_fk" FOREIGN KEY ("chatbotId") REFERENCES "public"."Chatbot"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "DocumentChunk" ADD CONSTRAINT "DocumentChunk_documentId_Document_id_fk" FOREIGN KEY ("documentId") REFERENCES "public"."Document"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "DocumentChunk" ADD CONSTRAINT "DocumentChunk_chatbotId_Chatbot_id_fk" FOREIGN KEY ("chatbotId") REFERENCES "public"."Chatbot"("id") ON DELETE cascade ON UPDATE no action;