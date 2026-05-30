CREATE TABLE "DemoRequest" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"company" text,
	"companySize" text,
	"useCase" text,
	"preferredSlot" text,
	"message" text,
	"status" text DEFAULT 'new' NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"updatedAt" timestamp (3) NOT NULL
);
