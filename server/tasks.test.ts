import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("tasks router", () => {
  it("should create a task", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.create({
      categoryId: 1,
      title: "Test Task",
      description: "Test Description",
      priority: "high",
      scheduledDate: "2026-02-22",
      scheduledTime: "10:00",
      estimatedDuration: 60,
    });

    expect(result).toEqual({ success: true });
  });

  it("should list tasks for a specific date", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.list({ date: "2026-02-22" });

    expect(Array.isArray(result)).toBe(true);
  });

  it("should update a task", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.update({
      id: 1,
      title: "Updated Task",
      priority: "medium",
    });

    expect(result).toEqual({ success: true });
  });

  it("should complete a task", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.complete({
      id: 1,
      actualDuration: 45,
    });

    expect(result).toEqual({ success: true });
  });

  it("should delete a task", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.delete({ id: 1 });

    expect(result).toEqual({ success: true });
  });
});

describe("categories router", () => {
  it("should create a category", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.create({
      name: "Test Category",
      color: "#3B82F6",
      icon: "bookmark",
    });

    expect(result).toEqual({ success: true });
  });

  it("should list categories", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should update a category", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.update({
      id: 1,
      name: "Updated Category",
      color: "#EF4444",
    });

    expect(result).toEqual({ success: true });
  });

  it("should delete a category", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.delete({ id: 1 });

    expect(result).toEqual({ success: true });
  });
});

describe("performance router", () => {
  it("should get daily performance", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.performance.getDailyPerformance({
      date: "2026-02-22",
    });

    // Result can be null or an object
    expect(result === null || typeof result === "object").toBe(true);
  });

  it("should get weekly performance", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.performance.getWeeklyPerformance({
      startDate: "2026-02-22",
    });

    expect(Array.isArray(result)).toBe(true);
  });

  it("should get monthly performance", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.performance.getMonthlyPerformance({
      month: "2026-02",
    });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("monthly goals router", () => {
  it("should create a monthly goal", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monthlyGoals.createGoal({
      month: "2026-02",
      targetProductivityPercentage: 80,
      targetTotalTasks: 30,
    });

    expect(result).toEqual({ success: true });
  });

  it("should get a monthly goal", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monthlyGoals.getGoal({ month: "2026-02" });

    // Result can be null or an object
    expect(result === null || typeof result === "object").toBe(true);
  });

  it("should update a monthly goal", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monthlyGoals.updateGoal({
      id: 1,
      targetProductivityPercentage: 85,
      targetTotalTasks: 35,
    });

    expect(result).toEqual({ success: true });
  });
});
