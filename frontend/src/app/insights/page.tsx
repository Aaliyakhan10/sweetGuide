'use client';

import { motion } from 'framer-motion';
import { useRewardStore } from '../../store/useRewardStore';
import { generateInsight, getTimeOfDay } from '../../utils/insights';
import { useSugarStore } from '../../store/useSugarStore';
import { useUserStore } from '../../store/useUserStore';
import { Insight, RiskLevel } from '../../types';
import { useMemo } from 'react';

// Generate sample insights for display
function useSampleInsights(): Insight[] {
    const { todayCount } = useSugarStore();
    const { bmi } = useUserStore();

    return useMemo(() => {
        const contexts = [
            { sleepHours: 5, stepsToday: 2000, bmi: bmi || 24, sugarCountToday: todayCount || 3, timeOfDay: 'morning' as const },
            { sleepHours: 7, stepsToday: 2500, bmi: bmi || 24, sugarCountToday: todayCount || 2, timeOfDay: 'evening' as const },
            { sleepHours: 6, stepsToday: 4500, bmi: 27, sugarCountToday: 4, timeOfDay: 'afternoon' as const },
            { sleepHours: 5.5, stepsToday: 3000, bmi: bmi || 22, sugarCountToday: 2, timeOfDay: 'morning' as const },
        ];

        return contexts
            .map((ctx) => generateInsight(ctx))
            .filter((i): i is Insight => i !== null);
    }, [todayCount, bmi]);
}

function SeverityBadge({ severity }: { severity: RiskLevel }) {
    return (
        <span
            className={`severity-${severity}`}
            style={{
                padding: '2px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
            }}
        >
            {severity}
        </span>
    );
}

export default function InsightsPage() {
    const currentInsight = useRewardStore((s) => s.currentInsight);
    const sampleInsights = useSampleInsights();

    const allInsights = currentInsight
        ? [currentInsight, ...sampleInsights.filter((i) => i.id !== currentInsight.id)]
        : sampleInsights;

    return (
        <div className="page-container">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <h1 className="heading-lg" style={{ marginBottom: 4 }}>Insights</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                    Personalized health context from your data
                </p>

                {allInsights.length === 0 ? (
                    <div className="glass-card" style={{ padding: 32, textAlign: 'center' }}>
                        <span style={{ fontSize: 48 }}>🧠</span>
                        <p className="heading-sm" style={{ marginTop: 12 }}>No insights yet</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                            Log some sugar to get personalized insights
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {allInsights.map((insight, i) => (
                            <motion.div
                                key={insight.id}
                                className={`insight-card severity-${insight.severity}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                    <span style={{ fontSize: 20 }}>
                                        {insight.severity === 'high' ? '⚠️' : insight.severity === 'medium' ? '💡' : 'ℹ️'}
                                    </span>
                                    <SeverityBadge severity={insight.severity} />
                                </div>
                                <p style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.6, marginBottom: 6 }}>
                                    {insight.message}
                                </p>
                                <p style={{ fontSize: 12, opacity: 0.7, fontStyle: 'italic' }}>
                                    {insight.reason}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* How Insights Work */}
                <motion.div
                    className="glass-card"
                    style={{ padding: 20, marginTop: 24 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <h3 className="heading-sm" style={{ marginBottom: 8 }}>💡 How insights work</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6 }}>
                        SweetShield analyzes your sugar intake patterns alongside your activity, sleep, and
                        health profile to provide contextual, personalized insights. All suggestions are general
                        wellness tips — not medical advice.
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
