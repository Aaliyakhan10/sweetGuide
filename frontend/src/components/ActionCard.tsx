'use client';

import { motion } from 'framer-motion';
import { useRewardStore } from '../store/useRewardStore';

export default function ActionCard() {
    const action = useRewardStore((s) => s.currentAction);
    const completeAction = useRewardStore((s) => s.completeAction);

    if (!action || action.completed) return null;

    const expiresAt = new Date(action.expiresAt);
    const now = new Date();
    const minutesLeft = Math.max(0, Math.round((expiresAt.getTime() - now.getTime()) / 60000));

    return (
        <motion.div
            className="action-card"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 28 }}>{action.icon}</span>
                <div style={{ flex: 1 }}>
                    <p className="heading-sm" style={{ marginBottom: 2 }}>Suggested Action</p>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                        {action.suggestion}
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    ⏱ {minutesLeft}m left to earn bonus XP
                </span>
                <motion.button
                    className="btn-primary"
                    style={{ width: 'auto', padding: '8px 20px', fontSize: 14 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={completeAction}
                >
                    Done ✓
                </motion.button>
            </div>
        </motion.div>
    );
}
