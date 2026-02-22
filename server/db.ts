import { eq, and, gte, lte, desc, asc, sum, count, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  categories, 
  tasks, 
  dailyPerformance,
  categoryPerformance,
  monthlyGoals,
  weeklyPerformance,
  type Task,
  type Category,
  type DailyPerformance,
  type CategoryPerformance,
  type MonthlyGoal,
  type WeeklyPerformance
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ CATEGORIES ============

export async function getCategories(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).where(eq(categories.userId, userId)).orderBy(asc(categories.order));
}

export async function createCategory(userId: number, data: { name: string; color?: string; icon?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(categories).values({
    userId,
    name: data.name,
    color: data.color || "#3B82F6",
    icon: data.icon || "bookmark",
  });
  
  return result;
}

export async function updateCategory(categoryId: number, data: Partial<{ name: string; color: string; icon: string }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(categories).set(data).where(eq(categories.id, categoryId));
}

export async function deleteCategory(categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(categories).where(eq(categories.id, categoryId));
}

// ============ TASKS ============

export async function getTasks(userId: number, date?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions: any[] = [eq(tasks.userId, userId)];
  
  if (date) {
    conditions.push(eq(sql`DATE(${tasks.scheduledDate})`, sql`DATE(${date})`));
  }
  
  return db.select().from(tasks).where(and(...conditions)).orderBy(desc(tasks.priority), asc(tasks.scheduledTime));
}

export async function getTasksByDateRange(userId: number, startDate: string, endDate: string) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tasks).where(
    and(
      eq(tasks.userId, userId),
      gte(sql`DATE(${tasks.scheduledDate})`, sql`DATE(${startDate})`),
      lte(sql`DATE(${tasks.scheduledDate})`, sql`DATE(${endDate})`)
    )
  ).orderBy(desc(tasks.scheduledDate), asc(tasks.scheduledTime));
}

export async function createTask(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(tasks).values({
    userId,
    ...data,
  });
}

export async function updateTask(taskId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(tasks).set(data).where(eq(tasks.id, taskId));
}

export async function deleteTask(taskId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(tasks).where(eq(tasks.id, taskId));
}

export async function completeTask(taskId: number, actualDuration?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(tasks).set({
    completed: true,
    completedAt: new Date(),
    actualDuration: actualDuration,
  }).where(eq(tasks.id, taskId));
}

// ============ PERFORMANCE ============

export async function getDailyPerformance(userId: number, date: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(dailyPerformance).where(
    and(
      eq(dailyPerformance.userId, userId),
      eq(sql`DATE(${dailyPerformance.date})`, sql`DATE(${date})`)
    )
  ).limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function getPerformanceRange(userId: number, startDate: string, endDate: string) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(dailyPerformance).where(
    and(
      eq(dailyPerformance.userId, userId),
      gte(sql`DATE(${dailyPerformance.date})`, sql`DATE(${startDate})`),
      lte(sql`DATE(${dailyPerformance.date})`, sql`DATE(${endDate})`)
    )
  ).orderBy(asc(dailyPerformance.date));
}

export async function upsertDailyPerformance(userId: number, date: string, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(dailyPerformance).values({
    userId,
    date,
    ...data,
  }).onDuplicateKeyUpdate({
    set: data,
  });
}

export async function getCategoryPerformance(userId: number, categoryId: number, date: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(categoryPerformance).where(
    and(
      eq(categoryPerformance.userId, userId),
      eq(categoryPerformance.categoryId, categoryId),
      eq(sql`DATE(${categoryPerformance.date})`, sql`DATE(${date})`)
    )
  ).limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function upsertCategoryPerformance(userId: number, categoryId: number, date: string, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(categoryPerformance).values({
    userId,
    categoryId,
    date,
    ...data,
  }).onDuplicateKeyUpdate({
    set: data,
  });
}

// ============ MONTHLY GOALS ============

export async function getMonthlyGoal(userId: number, month: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(monthlyGoals).where(
    and(
      eq(monthlyGoals.userId, userId),
      eq(sql`DATE_FORMAT(${monthlyGoals.month}, '%Y-%m')`, month)
    )
  ).limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function createMonthlyGoal(userId: number, month: string, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(monthlyGoals).values({
    userId,
    month,
    ...data,
  });
}

export async function updateMonthlyGoal(goalId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(monthlyGoals).set(data).where(eq(monthlyGoals.id, goalId));
}

// ============ WEEKLY PERFORMANCE ============

export async function getWeeklyPerformance(userId: number, weekStart: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(weeklyPerformance).where(
    and(
      eq(weeklyPerformance.userId, userId),
      eq(sql`DATE(${weeklyPerformance.weekStart})`, sql`DATE(${weekStart})`)
    )
  ).limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function upsertWeeklyPerformance(userId: number, weekStart: string, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const parsedDate = new Date(weekStart);
  return db.insert(weeklyPerformance).values({
    userId,
    weekStart: parsedDate,
    ...data,
  }).onDuplicateKeyUpdate({
    set: data,
  });
}
