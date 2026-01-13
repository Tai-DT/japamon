"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isVipActive = isVipActive;
exports.clampMasteryScore = clampMasteryScore;
exports.calculateNextReviewDate = calculateNextReviewDate;
async function isVipActive(prisma, userId) {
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
    if (user.isVip && user.vipExpiresAt) {
        return new Date(user.vipExpiresAt) > new Date();
    }
    return false;
}
function clampMasteryScore(score) {
    return Math.max(0, Math.min(100, score));
}
function calculateNextReviewDate(masteryScore) {
    const now = new Date();
    if (masteryScore <= 30) {
        return new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
    }
    else if (masteryScore <= 60) {
        return new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    }
    else if (masteryScore <= 80) {
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
    else {
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }
}
//# sourceMappingURL=helpers.js.map