'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SugarType, Intensity } from '../types';
import { useSugarStore } from '../store/useSugarStore';
import { useRewardStore } from '../store/useRewardStore';
import { useUserStore } from '../store/useUserStore';
import { calculateReward } from '../utils/rewards';
import { generateInsight, getTimeOfDay } from '../utils/insights';
import { generateAction } from '../utils/actions';

interface SugarLogSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

const PRESETS: { type: SugarType; icon: string; label: string }[] = [
    { type: 'chai', icon: '☕', label: 'Chai' },
    { type: 'cold_drink', icon: '🥤', label: 'Cold Drink' },
    { type: 'sweet', icon: '🍬', label: 'Sweet' },
    { type: 'packaged_snack', icon: '🍪', label: 'Packaged Snack' },
    { type: 'custom', icon: '✏️', label: 'Custom' },
];

export default function SugarLogSheet({ isOpen, onClose }: SugarLogSheetProps) {
    const [selectedType, setSelectedType] = useState<SugarType | null>(null);
    const [intensity, setIntensity] = useState<Intensity>('medium');
    const logSugar = useSugarStore((s) => s.logSugar);
    const todayCount = useSugarStore((s) => s.todayCount);
    const { streak, xp, updateStreak, addXp, setInsight, setAction, triggerRewardAnimation } = useRewardStore();
    const { bmi } = useUserStore();

    const handleLog = () => {
        if (!selectedType) return;

        logSugar(selectedType, intensity);
        updateStreak();

        // Reward engine
        const now = new Date();
        const reward = calculateReward({
            currentStreak: streak,
            currentXp: xp,
            loggedBefore6pm: now.getHours() < 18,
            actionCompletedLast24h: false,
        });
        addXp(reward.xpAwarded);
        triggerRewardAnimation(reward.xpAwarded);

        // Insight engine
        const insight = generateInsight({
            sleepHours: 7, // placeholder until health sync
            stepsToday: 3500,
            bmi: bmi || 22,
            sugarCountToday: todayCount + 1,
            timeOfDay: getTimeOfDay(),
        });
        setInsight(insight);

        // Action engine
        const action = generateAction({
            stepsToday: 3500,
            sleepHours: 7,
            bmi: bmi || 22,
            sugarCountToday: todayCount + 1,
        });
        setAction(action);

        // Reset & close
        setSelectedType(null);
        setIntensity('medium');
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        className="sheet-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />
                    <motion.div
                        className="sheet-container"
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                    >
                        <div className="sheet-handle" />

                        <h2 className="heading-md" style={{ marginBottom: 16 }}>Log Sugar Intake</h2>

                        {/* Presets */}
                        <div className="preset-grid" style={{ marginBottom: 20 }}>
                            {PRESETS.map((preset) => (
                                <button
                                    key={preset.type}
                                    className={`preset-btn ${selectedType === preset.type ? 'selected' : ''}`}
                                    onClick={() => setSelectedType(preset.type)}
                                    style={
                                        selectedType === preset.type
                                            ? { borderColor: 'var(--accent-purple)', background: 'rgba(168,85,247,0.1)' }
                                            : {}
                                    }
                                >
                                    <span className="preset-icon">{preset.icon}</span>
                                    <span>{preset.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Intensity */}
                        {selectedType && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{ marginBottom: 20 }}
                            >
                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8, fontWeight: 500 }}>
                                    Intensity
                                </p>
                                <div className="intensity-group">
                                    {(['low', 'medium', 'high'] as Intensity[]).map((level) => (
                                        <button
                                            key={level}
                                            className={`intensity-btn ${intensity === level ? 'selected' : ''}`}
                                            onClick={() => setIntensity(level)}
                                        >
                                            {level === 'low' ? '🟢' : level === 'medium' ? '🟡' : '🔴'}{' '}
                                            {level.charAt(0).toUpperCase() + level.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Submit */}
                        <button
                            className="btn-primary"
                            disabled={!selectedType}
                            onClick={handleLog}
                            style={{ marginTop: 4 }}
                        >
                            Log Sugar ⚡
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
