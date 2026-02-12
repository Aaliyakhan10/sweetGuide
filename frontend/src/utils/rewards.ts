import { Reward } from '../types';

/** Calculate reward XP based on behavioral reinforcement rules */
export function calculateReward(params: {
    currentStreak: number;
    currentXp: number;
    loggedBefore6pm: boolean;
    actionCompletedLast24h: boolean;
}): Reward {
    const { currentStreak, currentXp, loggedBefore6pm, actionCompletedLast24h } = params;

    let xp = 5; // base XP

    if (loggedBefore6pm) xp += 3;
    if (actionCompletedLast24h) xp += 2;

    // Streak milestone bonuses
    const streakBonus = getStreakBonus(currentStreak + 1);
    xp += streakBonus;

    // Variable reward — 20% chance of surprise bonus
    const surpriseReward = Math.random() < 0.2;
    const surpriseType = surpriseReward
        ? (['bonus_xp', 'badge', 'streak_shield'] as const)[Math.floor(Math.random() * 3)]
        : undefined;

    if (surpriseReward && surpriseType === 'bonus_xp') {
        xp += 10;
    }

    return {
        xpAwarded: xp,
        streakBonus,
        surpriseReward,
        surpriseType,
        totalXp: currentXp + xp,
        streak: currentStreak + 1,
    };
}

function getStreakBonus(streak: number): number {
    if (streak >= 30) return 25;
    if (streak >= 14) return 15;
    if (streak >= 7) return 10;
    if (streak >= 3) return 5;
    if (streak >= 1) return 2;
    return 0;
}

/** Get the next milestone target for a given streak */
export function getNextMilestone(streak: number): number {
    const milestones = [1, 3, 7, 14, 30];
    return milestones.find((m) => m > streak) ?? 30;
}

/** Hours remaining until streak resets (midnight) */
export function getStreakExpiryHours(): number {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(23, 59, 59, 999);
    return Math.max(0, Math.round((midnight.getTime() - now.getTime()) / (1000 * 60 * 60)));
}
