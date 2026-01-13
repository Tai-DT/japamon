import { PrismaService } from '../prisma/prisma.service';

/**
 * Helper Functions
 * Shared utility functions for consistency across the application
 */

/**
 * Check if user has active VIP subscription
 */
export async function isVipActive(
  prisma: PrismaService,
  userId: number,
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      isVip: true,
      vipExpiresAt: true,
    },
  });

  if (!user) {
    return false;
  }

  // Check if VIP is active and not expired
  if (user.isVip && user.vipExpiresAt) {
    return new Date(user.vipExpiresAt) > new Date();
  }

  return false;
}

/**
 * Clamp mastery score between 0 and 100
 */
export function clampMasteryScore(score: number): number {
  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate next review date based on mastery score (Spaced Repetition)
 */
export function calculateNextReviewDate(masteryScore: number): Date {
  const now = new Date();
  
  if (masteryScore <= 30) {
    return new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000); // 1 day
  } else if (masteryScore <= 60) {
    return new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // 3 days
  } else if (masteryScore <= 80) {
    return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
  } else {
    return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
  }
}
