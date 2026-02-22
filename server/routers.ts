import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { shareRouter } from "./routers/share";

// ============ TASK ROUTER ============

const taskRouter = router({
  list: protectedProcedure
    .input(z.object({ date: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      try {
        const tasks = await db.getTasks(ctx.user.id, input?.date);
        return tasks;
      } catch (error) {
        console.error("Error fetching tasks:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch tasks" });
      }
    }),

  listByDateRange: protectedProcedure
    .input(z.object({ startDate: z.string(), endDate: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const tasks = await db.getTasksByDateRange(ctx.user.id, input.startDate, input.endDate);
        return tasks;
      } catch (error) {
        console.error("Error fetching tasks by date range:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch tasks" });
      }
    }),

  create: protectedProcedure
    .input(z.object({
      categoryId: z.number(),
      title: z.string().min(1),
      description: z.string().optional(),
      priority: z.enum(["low", "medium", "high"]),
      scheduledDate: z.string(),
      scheduledTime: z.string().optional(),
      estimatedDuration: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createTask(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        console.error("Error creating task:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create task" });
      }
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      categoryId: z.number().optional(),
      title: z.string().optional(),
      description: z.string().optional(),
      priority: z.enum(["low", "medium", "high"]).optional(),
      scheduledDate: z.string().optional(),
      scheduledTime: z.string().optional(),
      estimatedDuration: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...data } = input;
        await db.updateTask(id, data);
        return { success: true };
      } catch (error) {
        console.error("Error updating task:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update task" });
      }
    }),

  complete: protectedProcedure
    .input(z.object({
      id: z.number(),
      actualDuration: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.completeTask(input.id, input.actualDuration);
        return { success: true };
      } catch (error) {
        console.error("Error completing task:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to complete task" });
      }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.deleteTask(input.id);
        return { success: true };
      } catch (error) {
        console.error("Error deleting task:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete task" });
      }
    }),
});

// ============ CATEGORY ROUTER ============

const categoryRouter = router({
  list: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const cats = await db.getCategories(ctx.user.id);
        return cats;
      } catch (error) {
        console.error("Error fetching categories:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch categories" });
      }
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      color: z.string().optional(),
      icon: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createCategory(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        console.error("Error creating category:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create category" });
      }
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      color: z.string().optional(),
      icon: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...data } = input;
        await db.updateCategory(id, data);
        return { success: true };
      } catch (error) {
        console.error("Error updating category:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update category" });
      }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.deleteCategory(input.id);
        return { success: true };
      } catch (error) {
        console.error("Error deleting category:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete category" });
      }
    }),
});

// ============ PERFORMANCE ROUTER ============

const performanceRouter = router({
  getDailyPerformance: protectedProcedure
    .input(z.object({ date: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const performance = await db.getDailyPerformance(ctx.user.id, input.date);
        return performance;
      } catch (error) {
        console.error("Error fetching daily performance:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch performance" });
      }
    }),

  getWeeklyPerformance: protectedProcedure
    .input(z.object({ startDate: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const performance = await db.getPerformanceRange(
          ctx.user.id,
          input.startDate,
          format(addDays(parseISO(input.startDate), 6), "yyyy-MM-dd")
        );
        return performance;
      } catch (error) {
        console.error("Error fetching weekly performance:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch performance" });
      }
    }),

  getMonthlyPerformance: protectedProcedure
    .input(z.object({ month: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const startDate = `${input.month}-01`;
        const endDate = format(endOfMonth(parseISO(startDate)), "yyyy-MM-dd");
        const performance = await db.getPerformanceRange(ctx.user.id, startDate, endDate);
        return performance;
      } catch (error) {
        console.error("Error fetching monthly performance:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch performance" });
      }
    }),
});

// ============ MONTHLY GOALS ROUTER ============

const monthlyGoalsRouter = router({
  getGoal: protectedProcedure
    .input(z.object({ month: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const goal = await db.getMonthlyGoal(ctx.user.id, input.month);
        return goal;
      } catch (error) {
        console.error("Error fetching monthly goal:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch goal" });
      }
    }),

  createGoal: protectedProcedure
    .input(z.object({
      month: z.string(),
      targetProductivityPercentage: z.number().min(0).max(100),
      targetTotalTasks: z.number().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createMonthlyGoal(ctx.user.id, input.month, {
          targetProductivityPercentage: input.targetProductivityPercentage,
          targetTotalTasks: input.targetTotalTasks,
        });
        return { success: true };
      } catch (error) {
        console.error("Error creating monthly goal:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create goal" });
      }
    }),

  updateGoal: protectedProcedure
    .input(z.object({
      id: z.number(),
      targetProductivityPercentage: z.number().min(0).max(100).optional(),
      targetTotalTasks: z.number().min(1).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...data } = input;
        await db.updateMonthlyGoal(id, data);
        return { success: true };
      } catch (error) {
        console.error("Error updating monthly goal:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to update goal" });
      }
    }),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  tasks: taskRouter,
  categories: categoryRouter,
  performance: performanceRouter,
  monthlyGoals: monthlyGoalsRouter,
  share: shareRouter,
});

export type AppRouter = typeof appRouter;
