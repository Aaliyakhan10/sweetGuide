'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRewardStore } from '../store/useRewardStore';

const PARTICLE_COUNT = 20;

interface Particle {
    id: number;
    x: number;
    y: number;
    size: number;
    color: string;
    delay: number;
}

function generateParticles(): Particle[] {
    const colors = ['#a855f7', '#3b82f6', '#22c55e', '#eab308', '#f97316', '#06b6d4'];
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 300,
        y: -(Math.random() * 200 + 50),
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.3,
    }));
}

/** Play a short reward beep using the Web Audio API */
function playRewardSound() {
    try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
    } catch {
        // Audio not available, fail silently
    }
}

export default function RewardAnimation() {
    const { showRewardAnimation, lastRewardXp, dismissRewardAnimation } = useRewardStore();
    const [particles, setParticles] = useState<Particle[]>([]);

    useEffect(() => {
        if (showRewardAnimation) {
            setParticles(generateParticles());
            playRewardSound();
            const timer = setTimeout(dismissRewardAnimation, 2000);
            return () => clearTimeout(timer);
        }
    }, [showRewardAnimation, dismissRewardAnimation]);

    return (
        <AnimatePresence>
            {showRewardAnimation && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    {/* Particles */}
                    {particles.map((p) => (
                        <motion.div
                            key={p.id}
                            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                            animate={{
                                x: p.x,
                                y: p.y,
                                scale: [0, 1.2, 0.8],
                                opacity: [1, 1, 0],
                            }}
                            transition={{ duration: 1.2, delay: p.delay, ease: 'easeOut' }}
                            style={{
                                position: 'absolute',
                                width: p.size,
                                height: p.size,
                                borderRadius: '50%',
                                background: p.color,
                                boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
                            }}
                        />
                    ))}

                    {/* XP Display */}
                    <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: [0, 1.3, 1], rotate: [-20, 5, 0] }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: 'backOut' }}
                        style={{
                            background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
                            borderRadius: '24px',
                            padding: '16px 32px',
                            boxShadow: '0 0 40px rgba(168, 85, 247, 0.5)',
                        }}
                    >
                        <div style={{
                            fontFamily: 'Outfit, sans-serif',
                            fontWeight: 800,
                            fontSize: '36px',
                            color: 'white',
                            textAlign: 'center',
                        }}>
                            +{lastRewardXp} XP
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
