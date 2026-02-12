// ─── Core Domain Types ───

export type SugarType = 'chai' | 'cold_drink' | 'sweet' | 'packaged_snack' | 'custom';
export type Intensity = 'low' | 'medium' | 'high';
export type RiskLevel = 'low' | 'medium' | 'high';
export type Gender = 'male' | 'female' | 'other';

export interface UserProfile {
    uuid: string;
    age: number;
    height: number; // cm
    weight: number; // kg
    gender: Gender;
    bmi: number;
    isLoggedIn: boolean;
    createdAt: string;
}

export interface SugarEvent {
    id: string;
    userId: string;
    timestamp: string;
    sugarType: SugarType;
    intensity: Intensity;
    estimatedSugarLevel: RiskLevel;
}

export interface DailyState {
    date: string;
    sugarCount: number;
    totalXp: number;
    streakCount: number;
    stepsToday: number;
    sleepHours: number;
    actionsCompleted: number;
}

export interface Reward {
    xpAwarded: number;
    streakBonus: number;
    surpriseReward: boolean;
    surpriseType?: 'bonus_xp' | 'badge' | 'streak_shield';
    totalXp: number;
    streak: number;
}

export interface Insight {
    id: string;
    message: string;
    severity: RiskLevel;
    reason: string;
    timestamp: string;
}

export interface Action {
    id: string;
    suggestion: string;
    icon: string;
    expiresAt: string; // 30 min from creation
    completed: boolean;
}

export interface SugarLogResponse {
    xpAwarded: number;
    streak: number;
    insight: Insight | null;
    action: Action | null;
    surpriseReward: boolean;
    totalXp: number;
}

export interface StreakMilestone {
    days: number;
    label: string;
    emoji: string;
    reached: boolean;
}

// ─── Onboarding Steps ───

export type OnboardingStep = 'age' | 'height' | 'weight' | 'gender' | 'health_sync';

export interface OnboardingData {
    age: number;
    height: number;
    weight: number;
    gender: Gender;
    healthSyncEnabled: boolean;
}
