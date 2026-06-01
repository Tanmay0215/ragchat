ALTER TABLE "Chatbot" DROP CONSTRAINT "Chatbot_organizationId_Organization_id_fk";
--> statement-breakpoint
ALTER TABLE "User" ADD COLUMN "organizationId" text;--> statement-breakpoint
ALTER TABLE "Chatbot" ADD CONSTRAINT "Chatbot_organizationId_Organization_id_fk" FOREIGN KEY ("organizationId") REFERENCES "public"."Organization"("id") ON DELETE cascade ON UPDATE no action;