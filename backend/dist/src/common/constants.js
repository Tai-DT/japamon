"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CULTIVATION_EXP = exports.ACCOUNT_LIMITS = exports.COMBO_MULTIPLIERS = exports.BATTLE_REWARDS = exports.STUDY_REWARDS = exports.SPACED_REPETITION = exports.ENERGY_REGEN = exports.ENERGY_COSTS = exports.MASTERY_INCREMENT = exports.MASTERY_THRESHOLDS = void 0;
exports.getComboMultiplier = getComboMultiplier;
exports.MASTERY_THRESHOLDS = {
    LEARNED: 70,
    BATTLE: 50,
    MASTERED: 80,
};
exports.MASTERY_INCREMENT = {
    VOCAB_CORRECT: 10,
    VOCAB_INCORRECT: -5,
    KANJI_CORRECT: 5,
    KANJI_INCORRECT: -5,
    GRAMMAR_CORRECT: 5,
    GRAMMAR_INCORRECT: -5,
    CHAT_QUIZ_CORRECT: 5,
};
exports.ENERGY_COSTS = {
    STUDY_CORRECT: 10,
    STUDY_INCORRECT: 5,
    BATTLE: 20,
    DUNGEON: 50,
    BOT_HUNT: 30,
    JLPT_TEST: 50,
};
exports.ENERGY_REGEN = {
    RATE_MINUTES: 5,
    MAX_ENERGY: 100,
};
exports.SPACED_REPETITION = {
    LOW_MASTERY: 1,
    MEDIUM_MASTERY: 3,
    HIGH_MASTERY: 7,
    MASTERED: 30,
};
exports.STUDY_REWARDS = {
    EXP_CORRECT: 10,
    EXP_INCORRECT: 5,
    GOLD_CORRECT: 5,
    GOLD_INCORRECT: 2,
};
exports.BATTLE_REWARDS = {
    WINNER_EXP: 50,
    WINNER_GOLD: 20,
    WINNER_FRIENDSHIP: 5,
    LOSER_EXP: 10,
    LOSER_MASTERY_PENALTY: -20,
};
exports.COMBO_MULTIPLIERS = [
    { minCombo: 0, multiplier: 1.0 },
    { minCombo: 3, multiplier: 1.2 },
    { minCombo: 5, multiplier: 1.5 },
    { minCombo: 10, multiplier: 2.0 },
    { minCombo: 20, multiplier: 2.5 },
    { minCombo: 30, multiplier: 3.0 },
    { minCombo: 50, multiplier: 4.0 },
    { minCombo: 100, multiplier: 5.0 },
];
function getComboMultiplier(combo) {
    let multiplier = 1.0;
    for (const tier of exports.COMBO_MULTIPLIERS) {
        if (combo >= tier.minCombo) {
            multiplier = tier.multiplier;
        }
    }
    return multiplier;
}
exports.ACCOUNT_LIMITS = {
    FREE_DAILY_STUDY: 50,
    FREE_DAILY_BATTLE: 5,
    FREE_DAILY_GACHA: 1,
    FREE_DAILY_DUNGEON: 3,
    VIP_DAILY_GACHA: 3,
    VIP_DAILY_DUNGEON: 10,
};
exports.CULTIVATION_EXP = {
    PER_CARD: 1,
    PER_BATTLE: 1,
    MULTIPLIER_BASE: 1.0,
};
//# sourceMappingURL=constants.js.map