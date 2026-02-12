'use client';

import { motion } from 'framer-motion';
import { useRewardStore } from '../../store/useRewardStore';
import { useSugarStore } from '../../store/useSugarStore';
import StreakDisplay from '../../components/StreakDisplay';
import InsightCard from '../../components/InsightCard';
import ActionCard from '../../components/ActionCard';

export default function DashboardPage() {
    const { xp, streak } = useRewardStore();
    const { todayCount, weeklyFrequency } = useSugarStore();

    // Sugar ring progress — max 6 per day as visual target
    const sugarPercent = Math.min(100, (todayCount / 6) * 100);
    const circumference = 2 * Math.PI * 54;
    const strokeDashoffset = circumference - (sugarPercent / 100) * circumference;

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <div className="page-container">
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
            >
                {/* Header */}
                <motion.div variants={itemVariants} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <div>
                        <h1 className="heading-lg">Dashboard</h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                            Track your sugar journey
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <span className="xp-badge">⚡ {xp} XP</span>
                        <span className="streak-badge">🔥 {streak}</span>
                    </div>
                </motion.div>

                {/* Sugar Ring Chart */}
                <motion.div
                    variants={itemVariants}
                    className="glass-card"
                    style={{ padding: 24, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 24 }}
                >
                    <div className="ring-container" style={{ width: 120, height: 120 }}>
                        <svg width="120" height="120" viewBox="0 0 120 120">
                            {/* Background ring */}
                            <circle
                                cx="60" cy="60" r="54"
                                fill="none"
                                stroke="rgba(255,255,255,0.06)"
                                strokeWidth="8"
                            />
                            {/* Progress ring */}
                            <motion.circle
                                cx="60" cy="60" r="54"
                                fill="none"
                                stroke={todayCount > 4 ? 'var(--accent-red)' : todayCount > 2 ? 'var(--accent-orange)' : 'var(--accent-green)'}
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                transform="rotate(-90 60 60)"
                            />
                        </svg>
                        <div className="ring-label">
                            <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 28 }}>{todayCount}</span>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>today</span>
                        </div>
                    </div>
                    <div>
                        <p className="heading-sm" style={{ marginBottom: 8 }}>Sugar Intake</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                            {todayCount === 0 ? 'No sugar logged today yet!' :
                                todayCount <= 2 ? 'Looking good! Stay mindful.' :
                                    todayCount <= 4 ? 'Getting there — stay aware.' :
                                        'High intake today — consider a break.'}
                        </p>
                        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 6 }}>
                            📊 Weekly: {weeklyFrequency} events
                        </p>
                    </div>
                </motion.div>

                {/* Insight Card */}
                <motion.div variants={itemVariants} style={{ marginBottom: 16 }}>
                    <InsightCard />
                </motion.div>

                {/* Action Card */}
                <motion.div variants={itemVariants} style={{ marginBottom: 16 }}>
                    <ActionCard />
                </motion.div>

                {/* Streak Section */}
                <motion.div variants={itemVariants} className="glass-card" style={{ padding: 24 }}>
                    <StreakDisplay />
                </motion.div>
            </motion.div>
        </div>
    );
}
