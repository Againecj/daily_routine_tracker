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

describe("share router", () => {
  it("should generate weekly share data", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.share.generateWeeklyShareData({
      weekStart: "2026-02-22",
      totalTasks: 20,
      completedTasks: 18,
      productivityPercentage: 90,
      totalTimeSpent: 300,
      streak: 5,
    });

    expect(result).toBeDefined();
    expect(result.shareText).toBeDefined();
    expect(result.urls).toBeDefined();
    expect(result.urls.twitter).toContain("twitter.com");
    expect(result.urls.facebook).toContain("facebook.com");
    expect(result.urls.linkedin).toContain("linkedin.com");
    expect(result.stats).toBeDefined();
    expect(result.stats.totalTasks).toBe(20);
    expect(result.stats.completedTasks).toBe(18);
    expect(result.stats.productivityPercentage).toBe(90);
  });

  it("should generate monthly share data", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.share.generateMonthlyShareData({
      month: "2026-02",
      totalTasks: 100,
      completedTasks: 85,
      productivityPercentage: 85,
      totalTimeSpent: 1200,
      bestDay: "Segunda-feira",
    });

    expect(result).toBeDefined();
    expect(result.shareText).toBeDefined();
    expect(result.urls).toBeDefined();
    expect(result.urls.whatsapp).toContain("wa.me");
    expect(result.urls.telegram).toContain("t.me");
    expect(result.stats).toBeDefined();
    expect(result.stats.totalTasks).toBe(100);
    expect(result.stats.completedTasks).toBe(85);
    expect(result.stats.month).toBeDefined();
  });

  it("should track share analytics", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.share.trackShare({
      platform: "twitter",
      type: "weekly",
      period: "2026-02-22",
    });

    expect(result).toEqual({ success: true });
  });

  it("should include streak in weekly share", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.share.generateWeeklyShareData({
      weekStart: "2026-02-22",
      totalTasks: 15,
      completedTasks: 14,
      productivityPercentage: 93,
      totalTimeSpent: 240,
      streak: 10,
    });

    expect(result.shareText).toContain("10");
    expect(result.shareText).toContain("🔥");
  });

  it("should format dates correctly in share text", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.share.generateWeeklyShareData({
      weekStart: "2026-02-22",
      totalTasks: 20,
      completedTasks: 18,
      productivityPercentage: 90,
      totalTimeSpent: 300,
      streak: 5,
    });

    expect(result.stats.weekStart).toBeDefined();
    expect(result.stats.weekEnd).toBeDefined();
    expect(result.shareText).toContain("Semana de");
  });

  it("should generate valid social media URLs", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.share.generateWeeklyShareData({
      weekStart: "2026-02-22",
      totalTasks: 20,
      completedTasks: 18,
      productivityPercentage: 90,
      totalTimeSpent: 300,
      streak: 5,
    });

    // Check that all URLs are properly encoded
    expect(result.urls.twitter).toContain("intent/tweet");
    expect(result.urls.facebook).toContain("sharer");
    expect(result.urls.linkedin).toContain("sharing");
    expect(result.urls.whatsapp).toContain("wa.me");
    expect(result.urls.telegram).toContain("t.me");

    // Check that text is URL encoded
    expect(result.urls.twitter).toContain("%");
  });
});
