import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Action, Insight, StreakMilestone } from '../types';

interface RewardState {
    xp: number;
    streak: number;
    lastLogDate: string; // ISO date-only string
    milestones: StreakMilestone[];
    currentInsight: Insight | null;
    currentAction: Action | null;
    showRewardAnimation: boolean;
    lastRewardXp: number;

    // Actions
    addXp: (amount: number) => void;
    updateStreak: () => void;
    setInsight: (insight: Insight | null) => void;
    setAction: (action: Action | null) => void;
    completeAction: () => void;
    triggerRewardAnimation: (xp: number) => void;
    dismissRewardAnimation: () => void;
    reset: () => void;
}

const MILESTONES: StreakMilestone[] = [
    { days: 1, label: 'First Step', emoji: '🌱', reached: false },
    { days: 3, label: 'Getting Started', emoji: '🔥', reached: false },
    { days: 7, label: 'One Week Strong', emoji: '⚡', reached: false },
    { days: 14, label: 'Two Week Warrior', emoji: '💪', reached: false },
    { days: 30, label: 'Monthly Master', emoji: '👑', reached: false },
];

function getTodayStr(): string {
    return new Date().toISOString().split('T')[0];
}

export const useRewardStore = create<RewardState>()(
    persist(
        (set, get) => ({
            xp: 0,
            streak: 0,
            lastLogDate: '',
            milestones: MILESTONES,
            currentInsight: null,
            currentAction: null,
            showRewardAnimation: false,
            lastRewardXp: 0,

            addXp: (amount) => set((s) => ({ xp: s.xp + amount })),

            updateStreak: () => {
                const today = getTodayStr();
                const { lastLogDate, streak } = get();

                if (lastLogDate === today) return; // already logged today

                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                const newStreak = lastLogDate === yesterdayStr ? streak + 1 : 1;

                const updatedMilestones = MILESTONES.map((m) => ({
                    ...m,
                    reached: newStreak >= m.days,
                }));

                set({
                    streak: newStreak,
                    lastLogDate: today,
                    milestones: updatedMilestones,
                });
            },

            setInsight: (insight) => set({ currentInsight: insight }),
            setAction: (action) => set({ currentAction: action }),

            completeAction: () => {
                const { currentAction } = get();
                if (!currentAction) return;

                const now = new Date();
                const expires = new Date(currentAction.expiresAt);
                if (now <= expires) {
                    set((s) => ({
                        currentAction: { ...currentAction, completed: true },
                        xp: s.xp + 5, // reward multiplier for completing action
                    }));
                }
            },

            triggerRewardAnimation: (xp) =>
                set({ showRewardAnimation: true, lastRewardXp: xp }),

            dismissRewardAnimation: () =>
                set({ showRewardAnimation: false }),

            reset: () =>
                set({
                    xp: 0,
                    streak: 0,
                    lastLogDate: '',
                    milestones: MILESTONES,
                    currentInsight: null,
                    currentAction: null,
                    showRewardAnimation: false,
                    lastRewardXp: 0,
                }),
        }),
        { name: 'sweetshield-rewards' }
    )
);
