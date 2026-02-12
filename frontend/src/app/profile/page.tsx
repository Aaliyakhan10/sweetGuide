'use client';

import { motion } from 'framer-motion';
import { useUserStore } from '../../store/useUserStore';
import { useRewardStore } from '../../store/useRewardStore';
import { useSugarStore } from '../../store/useSugarStore';

export default function ProfilePage() {
    const { age, height, weight, gender, bmi, isLoggedIn, uuid } = useUserStore();
    const { xp, streak } = useRewardStore();
    const { weeklyFrequency, events } = useSugarStore();

    const totalLogs = events.length;

    // BMI category
    const bmiCategory = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
    const bmiColor = bmi < 18.5 ? 'var(--accent-blue)' : bmi < 25 ? 'var(--accent-green)' : bmi < 30 ? 'var(--accent-orange)' : 'var(--accent-red)';

    return (
        <div className="page-container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                    <div style={{
                        width: 64,
                        height: 64,
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--gradient-accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 28,
                    }}>
                        {gender === 'male' ? '👨' : gender === 'female' ? '👩' : '🧑'}
                    </div>
                    <div>
                        <h1 className="heading-lg">Profile</h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                            {isLoggedIn ? 'Synced account' : 'Anonymous mode'}
                        </p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid" style={{ marginBottom: 20 }}>
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <span className="stat-value" style={{ color: 'var(--accent-purple)' }}>⚡ {xp}</span>
                        <span className="stat-label">Total XP</span>
                    </motion.div>
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                        <span className="stat-value" style={{ color: 'var(--accent-orange)' }}>🔥 {streak}</span>
                        <span className="stat-label">Day Streak</span>
                    </motion.div>
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <span className="stat-value" style={{ color: 'var(--accent-cyan)' }}>{totalLogs}</span>
                        <span className="stat-label">Total Logs</span>
                    </motion.div>
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                        <span className="stat-value" style={{ color: 'var(--accent-yellow)' }}>{weeklyFrequency}</span>
                        <span className="stat-label">This Week</span>
                    </motion.div>
                </div>

                {/* Health Profile */}
                <motion.div
                    className="glass-card"
                    style={{ padding: 20, marginBottom: 16 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <h3 className="heading-sm" style={{ marginBottom: 16 }}>📊 Health Profile</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <ProfileRow label="Age" value={`${age} years`} />
                        <ProfileRow label="Height" value={`${height} cm`} />
                        <ProfileRow label="Weight" value={`${weight} kg`} />
                        <ProfileRow label="Gender" value={gender.charAt(0).toUpperCase() + gender.slice(1)} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>BMI</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontWeight: 700, fontSize: 16, color: bmiColor }}>{bmi}</span>
                                <span style={{
                                    fontSize: 11,
                                    padding: '2px 8px',
                                    borderRadius: 'var(--radius-full)',
                                    background: `${bmiColor}20`,
                                    color: bmiColor,
                                    fontWeight: 600,
                                }}>
                                    {bmiCategory}
                                </span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Upgrade CTA */}
                {!isLoggedIn && (streak >= 3 || totalLogs >= 5) && (
                    <motion.div
                        className="glass-card"
                        style={{
                            padding: 20,
                            marginBottom: 16,
                            background: 'var(--gradient-card)',
                            border: '1px solid var(--border-active)',
                        }}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <h3 className="heading-sm" style={{ marginBottom: 4 }}>🔓 Unlock Full Experience</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>
                            Unlock deeper insights, cross-device sync & extra rewards.
                        </p>
                        <button className="btn-primary" style={{ fontSize: 14 }}>
                            Create Account →
                        </button>
                    </motion.div>
                )}

                {/* Device Info */}
                <motion.div
                    className="glass-card"
                    style={{ padding: 16 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        Device ID: {uuid?.slice(0, 8)}...
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>
                        🔒 Data encrypted. General wellness suggestions only — not medical advice.
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{label}</span>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{value}</span>
        </div>
    );
}
