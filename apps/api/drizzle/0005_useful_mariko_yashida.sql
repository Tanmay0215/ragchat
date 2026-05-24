CREATE TABLE "Booking" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"customerName" text NOT NULL,
	"customerEmail" text NOT NULL,
	"startTime" timestamp (3) NOT NULL,
	"endTime" timestamp (3) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"chatbotId" text NOT NULL,
	"conversationId" text,
	"assignedToId" text,
	"isGoogleEvent" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "BookingAvailability" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"chatbotId" text NOT NULL,
	"dayOfWeek" integer NOT NULL,
	"slotStart" text NOT NULL,
	"slotEnd" text NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_chatbotId_Chatbot_id_fk" FOREIGN KEY ("chatbotId") REFERENCES "public"."Chatbot"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_conversationId_Conversation_id_fk" FOREIGN KEY ("conversationId") REFERENCES "public"."Conversation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_assignedToId_User_id_fk" FOREIGN KEY ("assignedToId") REFERENCES "public"."User"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "BookingAvailability" ADD CONSTRAINT "BookingAvailability_userId_User_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "BookingAvailability" ADD CONSTRAINT "BookingAvailability_chatbotId_Chatbot_id_fk" FOREIGN KEY ("chatbotId") REFERENCES "public"."Chatbot"("id") ON DELETE cascade ON UPDATE no action;