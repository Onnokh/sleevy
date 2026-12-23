ALTER TABLE "account_settings" ADD COLUMN "weekly_recap" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "account_settings" ADD COLUMN "weekly_recap_hidden_week" date;