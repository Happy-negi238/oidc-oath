import { integer, pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";

export const registerApp = pgTable("register_app", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar("name", { length: 50 }).notNull(),
    applicationUrl: text("application_url").notNull(),
    email: varchar("email", { length: 60 }).notNull(),
    redirectUri: text("redirect_uri").notNull(),
    clientId: varchar("client_id", { length: 64 }).unique(),
    clientSecret: varchar("client_secret", { length: 64 }).unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .notNull()
        .$onUpdate(() => new Date())
});

export const usersTable = pgTable("users_table", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    firstName: varchar("first_name", { length: 50 }).notNull(),
    lastName: varchar("last_name", { length: 50 }),
    email: varchar("email", { length: 50 }).notNull().unique(),
    password: varchar("password", { length: 64 }).unique().notNull(),
    refreshToken: varchar("refresh_token"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .notNull()
        .$onUpdate(() => new Date())
});
