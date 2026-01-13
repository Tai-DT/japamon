/**
 * Game Constants
 * Centralized constants for consistency across the application
 */

// Mastery Score Thresholds
export const MASTERY_THRESHOLDS = {
  LEARNED: 70, // Card is considered "learned" at this mastery score
  BATTLE: 50, // Minimum mastery score to use card in battle
  MASTERED: 80, // Card is considered "mastered" at this mastery score
} as const;

// Mastery Score Increments
export const MASTERY_INCREMENT = {
  VOCAB_CORRECT: 10,
  VOCAB_INCORRECT: -5,
  KANJI_CORRECT: 5,
  KANJI_INCORRECT: -5,
  GRAMMAR_CORRECT: 5,
  GRAMMAR_INCORRECT: -5,
  CHAT_QUIZ_CORRECT: 5,
} as const;

// Energy Costs
export const ENERGY_COSTS = {
  STUDY_CORRECT: 10,
  STUDY_INCORRECT: 5, // Reduced penalty for wrong answers
  BATTLE: 20,
  DUNGEON: 50, // Base cost, varies by dungeon
  BOT_HUNT: 30,
  JLPT_TEST: 50,
} as const;

// Energy Regeneration
export const ENERGY_REGEN = {
  RATE_MINUTES: 5, // 1 energy per 5 minutes
  MAX_ENERGY: 100, // Default max energy
} as const;

// Spaced Repetition Intervals (in days)
export const SPACED_REPETITION = {
  LOW_MASTERY: 1, // 0-30 mastery: review daily
  MEDIUM_MASTERY: 3, // 31-60 mastery: review every 3 days
  HIGH_MASTERY: 7, // 61-80 mastery: review every 7 days
  MASTERED: 30, // 81-100 mastery: review every 30 days
} as const;

// Study Rewards
export const STUDY_REWARDS = {
  EXP_CORRECT: 10,
  EXP_INCORRECT: 5,
  GOLD_CORRECT: 5,
  GOLD_INCORRECT: 2,
} as const;

// Battle Rewards
export const BATTLE_REWARDS = {
  WINNER_EXP: 50,
  WINNER_GOLD: 20,
  WINNER_FRIENDSHIP: 5,
  LOSER_EXP: 10,
  LOSER_MASTERY_PENALTY: -20, // Reduced from reset to 0
} as const;

// Combo Multipliers (matching combo.service.ts)
export const COMBO_MULTIPLIERS = [
  { minCombo: 0, multiplier: 1.0 },
  { minCombo: 3, multiplier: 1.2 },
  { minCombo: 5, multiplier: 1.5 },
  { minCombo: 10, multiplier: 2.0 },
  { minCombo: 20, multiplier: 2.5 },
  { minCombo: 30, multiplier: 3.0 },
  { minCombo: 50, multiplier: 4.0 },
  { minCombo: 100, multiplier: 5.0 },
] as const;

// Helper function to get multiplier for combo count
export function getComboMultiplier(combo: number): number {
  let multiplier = 1.0;
  for (const tier of COMBO_MULTIPLIERS) {
    if (combo >= tier.minCombo) {
      multiplier = tier.multiplier;
    }
  }
  return multiplier;
}

// Account Limits
export const ACCOUNT_LIMITS = {
  FREE_DAILY_STUDY: 50,
  FREE_DAILY_BATTLE: 5,
  FREE_DAILY_GACHA: 1,
  FREE_DAILY_DUNGEON: 3,
  VIP_DAILY_GACHA: 3,
  VIP_DAILY_DUNGEON: 10,
} as const;

// Cultivation EXP Gain
export const CULTIVATION_EXP = {
  PER_CARD: 1,
  PER_BATTLE: 1,
  MULTIPLIER_BASE: 1.0, // Base multiplier from realm
} as const;
