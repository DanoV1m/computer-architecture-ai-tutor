import { pgTable, serial, text, timestamp, integer, varchar } from "drizzle-orm/pg-core";

export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).default("New Chat"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").references(() => chatSessions.id),
  role: varchar("role", { length: 20 }).notNull(), // "user" | "assistant"
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  topic: varchar("topic", { length: 255 }).notNull(),
  difficulty: varchar("difficulty", { length: 50 }).notNull(),
  questionsJson: text("questions_json").notNull(),
  answersJson: text("answers_json"),
  score: integer("score"),
  total: integer("total"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const topicProgress = pgTable("topic_progress", {
  id: serial("id").primaryKey(),
  topicName: varchar("topic_name", { length: 255 }).notNull(),
  masteryLevel: integer("mastery_level").default(0), // 0-100
  questionsAttempted: integer("questions_attempted").default(0),
  questionsCorrect: integer("questions_correct").default(0),
  lastStudied: timestamp("last_studied").defaultNow(),
});
