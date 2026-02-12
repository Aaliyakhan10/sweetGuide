import { Action } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface ActionContext {
    stepsToday: number;
    sleepHours: number;
    bmi: number;
    sugarCountToday: number;
}

interface ActionRule {
    condition: (ctx: ActionContext) => boolean;
    suggestion: string;
    icon: string;
}

const ACTION_RULES: ActionRule[] = [
    {
        condition: (ctx) => ctx.stepsToday < 4000,
        suggestion: 'Take a 10-minute walk around the block',
        icon: '🚶',
    },
    {
        condition: (ctx) => ctx.sleepHours < 6,
        suggestion: 'Drink a glass of water — no more sugar tonight',
        icon: '💧',
    },
    {
        condition: (ctx) => ctx.bmi > 25 && ctx.sugarCountToday >= 2,
        suggestion: 'Try a protein-rich snack instead next time',
        icon: '🥜',
    },
    {
        condition: (ctx) => ctx.sugarCountToday >= 3,
        suggestion: 'Take 5 deep breaths before your next craving',
        icon: '🧘',
    },
    {
        condition: () => true, // fallback
        suggestion: 'Drink a glass of water right now',
        icon: '💧',
    },
];

/** Generate a single micro-action suggestion based on context */
export function generateAction(ctx: ActionContext): Action {
    const matched = ACTION_RULES.find((rule) => rule.condition(ctx));
    const rule = matched ?? ACTION_RULES[ACTION_RULES.length - 1];

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes

    return {
        id: uuidv4(),
        suggestion: rule.suggestion,
        icon: rule.icon,
        expiresAt: expiresAt.toISOString(),
        completed: false,
    };
}
