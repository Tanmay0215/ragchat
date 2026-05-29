ALTER TABLE "Chatbot" ADD COLUMN "teaserEnabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "Chatbot" ADD COLUMN "teaserTitle" text DEFAULT 'Ask me anything!';--> statement-breakpoint
ALTER TABLE "Chatbot" ADD COLUMN "teaserSubtitle" text DEFAULT 'Have questions? I reply instantly.';