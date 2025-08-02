import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, integer, decimal, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const itineraries = pgTable("itineraries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  currentLocation: text("current_location").notNull(), // User's current/starting location
  budget: text("budget").notNull(), // 'low', 'medium', 'high'
  peopleCount: text("people_count").notNull(),
  duration: text("duration").notNull(),
  interests: text("interests").array().notNull(),
  explorationRange: integer("exploration_range").notNull(),
  travelHours: text("travel_hours").notNull(),
  generatedItineraries: jsonb("generated_itineraries").notNull(), // Array of multiple itinerary options
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itineraryId: varchar("itinerary_id").notNull(),
  email: text("email").notNull(),
  plan: text("plan").notNull(), // 'basic', 'standard', 'premium'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  status: text("status").notNull().default("pending"), // 'pending', 'completed', 'failed'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertItinerarySchema = createInsertSchema(itineraries).omit({
  id: true,
  userId: true,
  generatedItineraries: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  stripePaymentIntentId: true,
  status: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Itinerary = typeof itineraries.$inferSelect;
export type InsertItinerary = z.infer<typeof insertItinerarySchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
