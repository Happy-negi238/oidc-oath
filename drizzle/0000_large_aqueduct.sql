CREATE TABLE "register_app" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "register_app_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(50) NOT NULL,
	"application_url" text NOT NULL,
	"email" varchar(60) NOT NULL,
	"redirect_uri" text NOT NULL,
	"client_id" varchar(64),
	"client_secret" varchar(64),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "register_app_email_unique" UNIQUE("email"),
	CONSTRAINT "register_app_client_id_unique" UNIQUE("client_id"),
	CONSTRAINT "register_app_client_secret_unique" UNIQUE("client_secret")
);
