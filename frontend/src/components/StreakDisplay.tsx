'use client';

import { motion } from 'framer-motion';
import { useRewardStore } from '../store/useRewardStore';
import { getStreakExpiryHours } from '../utils/rewards';

export default function StreakDisplay() {
    const { streak, milestones } = useRewardStore();
    const expiryHours = getStreakExpiryHours();

    return (
        <div>
            {/* Streak Count with Flame */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <motion.div
                    className={streak > 0 ? 'animate-flame' : ''}
                    style={{ fontSize: 40 }}
                >
                    {streak > 0 ? '🔥' : '❄️'}
                </motion.div>
                <div>
                    <p className="heading-lg" style={{
                        background: streak > 0 ? 'var(--gradient-fire)' : 'var(--text-muted)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        {streak} Day{streak !== 1 ? 's' : ''}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {streak > 0 ? 'Streak active!' : 'Log sugar to start a streak'}
                    </p>
                </div>
            </div>

            {/* Loss Aversion Banner */}
            {streak > 0 && expiryHours <= 6 && (
                <motion.div
                    className="loss-banner"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <span>⚡</span>
                    Your {streak}-day streak expires in {expiryHours} hour{expiryHours !== 1 ? 's' : ''}!
                </motion.div>
            )}

            {/* Milestones */}
            <div style={{ marginTop: 16 }}>
                {milestones.map((m) => (
                    <div className="milestone-row" key={m.days}>
                        <div className={`milestone-marker ${m.reached ? 'reached' : 'upcoming'}`}>
                            {m.emoji}
                        </div>
                        <div style={{ flex: 1 }}>
                            <p style={{ fontWeight: 600, fontSize: 14, color: m.reached ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                {m.label}
                            </p>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                {m.days} day{m.days > 1 ? 's' : ''}
                            </p>
                        </div>
                        {m.reached && (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                style={{ color: 'var(--accent-green)', fontSize: 18 }}
                            >
                                ✓
                            </motion.span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
