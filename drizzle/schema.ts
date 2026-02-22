import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar,
  decimal,
  boolean,
  date,
  time
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  theme: mysqlEnum("theme", ["light", "dark"]).default("light").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Categories for organizing tasks
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  color: varchar("color", { length: 7 }).default("#3B82F6").notNull(), // Hex color
  icon: varchar("icon", { length: 50 }).default("bookmark").notNull(), // Lucide icon name
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Daily tasks
 */
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  scheduledDate: date("scheduledDate").notNull(), // Date the task is scheduled for
  scheduledTime: time("scheduledTime"), // Optional time
  estimatedDuration: int("estimatedDuration"), // Duration in minutes
  actualDuration: int("actualDuration"), // Actual time spent in minutes
  completed: boolean("completed").default(false).notNull(),
  completedAt: timestamp("completedAt"), // When the task was marked as completed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

/**
 * Daily performance tracking
 */
export const dailyPerformance = mysqlTable("dailyPerformance", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  date: date("date").notNull(),
  totalTasks: int("totalTasks").default(0).notNull(),
  completedTasks: int("completedTasks").default(0).notNull(),
  productivityPercentage: decimal("productivityPercentage", { precision: 5, scale: 2 }).default("0").notNull(),
  streak: int("streak").default(0).notNull(), // Consecutive productive days
  totalTimeSpent: int("totalTimeSpent").default(0).notNull(), // Total time in minutes
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DailyPerformance = typeof dailyPerformance.$inferSelect;
export type InsertDailyPerformance = typeof dailyPerformance.$inferInsert;

/**
 * Category performance tracking (time spent per category per day)
 */
export const categoryPerformance = mysqlTable("categoryPerformance", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId").notNull(),
  date: date("date").notNull(),
  timeSpent: int("timeSpent").default(0).notNull(), // Time in minutes
  tasksCompleted: int("tasksCompleted").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CategoryPerformance = typeof categoryPerformance.$inferSelect;
export type InsertCategoryPerformance = typeof categoryPerformance.$inferInsert;

/**
 * Monthly goals
 */
export const monthlyGoals = mysqlTable("monthlyGoals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  month: varchar("month", { length: 7 }).notNull(), // Format: YYYY-MM
  targetProductivityPercentage: decimal("targetProductivityPercentage", { precision: 5, scale: 2 }).default("80").notNull(),
  targetTotalTasks: int("targetTotalTasks").default(30).notNull(),
  currentProductivityPercentage: decimal("currentProductivityPercentage", { precision: 5, scale: 2 }).default("0").notNull(),
  currentTotalTasks: int("currentTotalTasks").default(0).notNull(),
  currentCompletedTasks: int("currentCompletedTasks").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MonthlyGoal = typeof monthlyGoals.$inferSelect;
export type InsertMonthlyGoal = typeof monthlyGoals.$inferInsert;

/**
 * Weekly performance summary (cached for quick access)
 */
export const weeklyPerformance = mysqlTable("weeklyPerformance", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  weekStart: date("weekStart").notNull(), // Monday of the week
  totalTasks: int("totalTasks").default(0).notNull(),
  completedTasks: int("completedTasks").default(0).notNull(),
  productivityPercentage: decimal("productivityPercentage", { precision: 5, scale: 2 }).default("0").notNull(),
  totalTimeSpent: int("totalTimeSpent").default(0).notNull(),
  mostProductiveDay: varchar("mostProductiveDay", { length: 10 }), // Day name
  mostProductiveCategory: int("mostProductiveCategory"), // Category ID
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WeeklyPerformance = typeof weeklyPerformance.$inferSelect;
export type InsertWeeklyPerformance = typeof weeklyPerformance.$inferInsert;
