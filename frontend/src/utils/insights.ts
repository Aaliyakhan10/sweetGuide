import { Insight, RiskLevel } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface InsightContext {
    sleepHours: number;
    stepsToday: number;
    bmi: number;
    sugarCountToday: number;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
}

interface InsightRule {
    condition: (ctx: InsightContext) => boolean;
    message: string;
    reason: string;
    severity: RiskLevel;
}

const INSIGHT_RULES: InsightRule[] = [
    {
        condition: (ctx) => ctx.sleepHours < 6 && ctx.timeOfDay === 'morning',
        message: 'On low-sleep days, sugar can increase afternoon crashes.',
        reason: 'Your sleep was below average last night',
        severity: 'medium',
    },
    {
        condition: (ctx) => ctx.stepsToday < 3000 && ctx.timeOfDay === 'evening',
        message: 'With low activity today, sugar is more likely to impact your sleep.',
        reason: 'Your step count is below 3,000 today',
        severity: 'high',
    },
    {
        condition: (ctx) => ctx.bmi > 25 && ctx.sugarCountToday >= 3,
        message: 'Repeated sugar intake combined with your profile suggests switching to a protein snack.',
        reason: 'Multiple sugar events logged today with elevated BMI',
        severity: 'high',
    },
    {
        condition: (ctx) => ctx.sugarCountToday >= 4,
        message: 'You\'ve had quite a bit of sugar today. Consider water or a walk instead.',
        reason: 'You\'ve logged 4+ sugar events today',
        severity: 'high',
    },
    {
        condition: (ctx) => ctx.stepsToday < 4000 && ctx.timeOfDay === 'afternoon',
        message: 'A short walk could help your body process today\'s sugar more effectively.',
        reason: 'Low activity combined with sugar intake',
        severity: 'low',
    },
    {
        condition: (ctx) => ctx.sleepHours < 7 && ctx.sugarCountToday >= 2,
        message: 'Low sleep + sugar can create an energy rollercoaster. Stay hydrated.',
        reason: 'Below-average sleep and multiple sugar events',
        severity: 'medium',
    },
];

/** Generate a contextual insight based on current user state */
export function generateInsight(ctx: InsightContext): Insight | null {
    const matched = INSIGHT_RULES.filter((rule) => rule.condition(ctx));
    if (matched.length === 0) return null;

    // Pick the highest severity match
    const prioritized = matched.sort((a, b) => {
        const order: Record<RiskLevel, number> = { high: 3, medium: 2, low: 1 };
        return order[b.severity] - order[a.severity];
    })[0];

    return {
        id: uuidv4(),
        message: prioritized.message,
        severity: prioritized.severity,
        reason: `Suggested because ${prioritized.reason.toLowerCase()}`,
        timestamp: new Date().toISOString(),
    };
}

/** Get time of day category */
export function getTimeOfDay(): InsightContext['timeOfDay'] {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    if (hour < 21) return 'evening';
    return 'night';
}
