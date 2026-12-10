CREATE TABLE "games" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"emoji" text DEFAULT '🎮' NOT NULL,
	"tagline" text DEFAULT '' NOT NULL,
	"delete_token" text NOT NULL,
	"plays" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now()
);
