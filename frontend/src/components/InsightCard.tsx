'use client';

import { motion } from 'framer-motion';
import { useRewardStore } from '../store/useRewardStore';

export default function InsightCard() {
    const insight = useRewardStore((s) => s.currentInsight);

    if (!insight) return null;

    const severityClass = `severity-${insight.severity}`;

    return (
        <motion.div
            className={`insight-card ${severityClass}`}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 22, flexShrink: 0 }}>
                    {insight.severity === 'high' ? '⚠️' : insight.severity === 'medium' ? '💡' : 'ℹ️'}
                </span>
                <div>
                    <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, lineHeight: 1.5 }}>
                        {insight.message}
                    </p>
                    <p style={{ fontSize: 12, opacity: 0.7, fontStyle: 'italic' }}>
                        {insight.reason}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}
