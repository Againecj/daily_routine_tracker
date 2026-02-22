import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";

export const shareRouter = router({
  /**
   * Generate share data for weekly performance
   * Returns formatted text and social media URLs
   */
  generateWeeklyShareData: protectedProcedure
    .input(
      z.object({
        weekStart: z.string(),
        totalTasks: z.number(),
        completedTasks: z.number(),
        productivityPercentage: z.number(),
        totalTimeSpent: z.number(), // in minutes
        streak: z.number(),
      })
    )
    .query(({ input }) => {
      const { weekStart, totalTasks, completedTasks, productivityPercentage, totalTimeSpent, streak } = input;

      // Format date
      const weekDate = new Date(weekStart);
      const weekEndDate = new Date(weekDate);
      weekEndDate.setDate(weekEndDate.getDate() + 6);

      const weekStartFormatted = weekDate.toLocaleDateString("pt-PT", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      const weekEndFormatted = weekEndDate.toLocaleDateString("pt-PT", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      // Generate share text
      const shareText = `Semana de ${weekStartFormatted} a ${weekEndFormatted}:
🎯 ${completedTasks}/${totalTasks} tarefas concluídas
📊 ${productivityPercentage}% de produtividade
⏱️ ${Math.round(totalTimeSpent / 60)}h dedicadas
🔥 ${streak} dias consecutivos

Estou a melhorar minha rotina diária com Daily Routine Tracker! #Produtividade #RotinaDigiária`;

      // Generate social media URLs
      const encodedText = encodeURIComponent(shareText);
      const currentUrl = "https://daily-routine-tracker.manus.space"; // This will be replaced with actual domain

      return {
        shareText,
        urls: {
          twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
          facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodedText}`,
          linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`,
          whatsapp: `https://wa.me/?text=${encodedText}`,
          telegram: `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodedText}`,
        },
        stats: {
          totalTasks,
          completedTasks,
          productivityPercentage,
          totalTimeSpent,
          streak,
          weekStart: weekStartFormatted,
          weekEnd: weekEndFormatted,
        },
      };
    }),

  /**
   * Generate share data for monthly performance
   */
  generateMonthlyShareData: protectedProcedure
    .input(
      z.object({
        month: z.string(), // YYYY-MM format
        totalTasks: z.number(),
        completedTasks: z.number(),
        productivityPercentage: z.number(),
        totalTimeSpent: z.number(), // in minutes
        bestDay: z.string().optional(),
      })
    )
    .query(({ input }) => {
      const { month, totalTasks, completedTasks, productivityPercentage, totalTimeSpent, bestDay } = input;

      // Format date
      const monthDate = new Date(month + "-01");
      const monthFormatted = monthDate.toLocaleDateString("pt-PT", {
        month: "long",
        year: "numeric",
      });

      // Generate share text
      const shareText = `Mês de ${monthFormatted}:
🎯 ${completedTasks}/${totalTasks} tarefas concluídas
📊 ${productivityPercentage}% de produtividade média
⏱️ ${Math.round(totalTimeSpent / 60)}h dedicadas
${bestDay ? `🌟 Melhor dia: ${bestDay}` : ""}

Estou a melhorar minha rotina diária com Daily Routine Tracker! #Produtividade #RotinaDigiária`;

      // Generate social media URLs
      const encodedText = encodeURIComponent(shareText);
      const currentUrl = "https://daily-routine-tracker.manus.space";

      return {
        shareText,
        urls: {
          twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
          facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodedText}`,
          linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`,
          whatsapp: `https://wa.me/?text=${encodedText}`,
          telegram: `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodedText}`,
        },
        stats: {
          totalTasks,
          completedTasks,
          productivityPercentage,
          totalTimeSpent,
          month: monthFormatted,
          bestDay: bestDay || "N/A",
        },
      };
    }),

  /**
   * Track share analytics
   */
  trackShare: protectedProcedure
    .input(
      z.object({
        platform: z.enum(["twitter", "facebook", "linkedin", "whatsapp", "telegram", "clipboard"]),
        type: z.enum(["weekly", "monthly"]),
        period: z.string(), // YYYY-MM-DD or YYYY-MM
      })
    )
    .mutation(({ input, ctx }) => {
      // In a real application, you would save this to the database
      // For now, we'll just log it
      console.log(`[Share Analytics] User ${ctx.user.id} shared ${input.type} report on ${input.platform}`);

      return { success: true };
    }),
});
