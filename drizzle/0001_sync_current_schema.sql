CREATE TYPE "public"."request_status" AS ENUM('pending', 'accepted', 'declined');--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "skills" text[];--> statement-breakpoint
UPDATE "profile" SET "skills" = ARRAY["skill"];--> statement-breakpoint
ALTER TABLE "profile" ALTER COLUMN "skills" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "services" text[];--> statement-breakpoint
UPDATE "profile" SET "services" = ARRAY["service"];--> statement-breakpoint
ALTER TABLE "profile" ALTER COLUMN "services" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" DROP COLUMN "skill";--> statement-breakpoint
ALTER TABLE "profile" DROP COLUMN "service";--> statement-breakpoint
CREATE TABLE "message" (
	"id" text PRIMARY KEY NOT NULL,
	"sender_id" text NOT NULL,
	"receiver_id" text NOT NULL,
	"content" text NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"read_at" timestamp,
	"reply_to_message_id" text
);
--> statement-breakpoint
CREATE TABLE "request" (
	"id" text PRIMARY KEY NOT NULL,
	"sender_id" text NOT NULL,
	"receiver_id" text NOT NULL,
	"type" text NOT NULL,
	"note" text NOT NULL,
	"status" "request_status" DEFAULT 'pending' NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "review" (
	"id" text PRIMARY KEY NOT NULL,
	"profile_id" text NOT NULL,
	"reviewer_id" text NOT NULL,
	"comment" text NOT NULL,
	"rating" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "review_rating_range" CHECK ("review"."rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_sender_id_user_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_receiver_id_user_id_fk" FOREIGN KEY ("receiver_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_reply_to_message_id_message_id_fk" FOREIGN KEY ("reply_to_message_id") REFERENCES "public"."message"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_sender_id_user_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_receiver_id_user_id_fk" FOREIGN KEY ("receiver_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review" ADD CONSTRAINT "review_profile_id_profile_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profile"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review" ADD CONSTRAINT "review_reviewer_id_user_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "message_sender_idx" ON "message" USING btree ("sender_id");--> statement-breakpoint
CREATE INDEX "message_receiver_idx" ON "message" USING btree ("receiver_id");--> statement-breakpoint
CREATE INDEX "message_timestamp_idx" ON "message" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "request_sender_idx" ON "request" USING btree ("sender_id");--> statement-breakpoint
CREATE INDEX "request_receiver_idx" ON "request" USING btree ("receiver_id");--> statement-breakpoint
CREATE INDEX "review_profile_idx" ON "review" USING btree ("profile_id");--> statement-breakpoint
CREATE INDEX "review_reviewer_idx" ON "review" USING btree ("reviewer_id");
