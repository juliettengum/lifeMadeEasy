ALTER TABLE "profile" ADD COLUMN "intent" text DEFAULT 'both' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "payment_preference" text DEFAULT 'either' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "budget_note" text;--> statement-breakpoint
