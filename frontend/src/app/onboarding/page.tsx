'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUserStore } from '../../store/useUserStore';
import { Gender, OnboardingStep } from '../../types';

const STEPS: OnboardingStep[] = ['age', 'height', 'weight', 'gender', 'health_sync'];

const STEP_CONFIG: Record<OnboardingStep, { title: string; subtitle: string; emoji: string }> = {
    age: { title: 'How old are you?', subtitle: 'Helps us personalize your insights', emoji: '🎂' },
    height: { title: 'Your height', subtitle: 'In centimeters', emoji: '📏' },
    weight: { title: 'Your weight', subtitle: 'In kilograms', emoji: '⚖️' },
    gender: { title: 'Your gender', subtitle: 'For more accurate health context', emoji: '👤' },
    health_sync: { title: 'Health data sync', subtitle: 'Better insights with fitness data', emoji: '❤️‍🩹' },
};

export default function OnboardingPage() {
    const router = useRouter();
    const completeOnboarding = useUserStore((s) => s.completeOnboarding);
    const [stepIndex, setStepIndex] = useState(0);
    const [age, setAge] = useState('');
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [gender, setGender] = useState<Gender>('other');
    const [healthSync, setHealthSync] = useState(false);

    const currentStep = STEPS[stepIndex];
    const config = STEP_CONFIG[currentStep];

    const canProceed = (): boolean => {
        switch (currentStep) {
            case 'age': return !!age && Number(age) > 0 && Number(age) < 120;
            case 'height': return !!height && Number(height) > 50 && Number(height) < 300;
            case 'weight': return !!weight && Number(weight) > 10 && Number(weight) < 500;
            case 'gender': return true;
            case 'health_sync': return true;
        }
    };

    const handleNext = () => {
        if (stepIndex < STEPS.length - 1) {
            setStepIndex(stepIndex + 1);
        } else {
            completeOnboarding({
                age: Number(age),
                height: Number(height),
                weight: Number(weight),
                gender,
                healthSyncEnabled: healthSync,
            });
            router.replace('/dashboard');
        }
    };

    const handleBack = () => {
        if (stepIndex > 0) setStepIndex(stepIndex - 1);
    };

    return (
        <div className="onboarding-container">
            {/* Logo */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: 32, textAlign: 'center' }}
            >
                <p style={{
                    fontFamily: 'Outfit, sans-serif',
                    fontSize: 32,
                    fontWeight: 800,
                    background: 'var(--gradient-accent)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    🛡️ SweetShield
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                    Your sugar awareness companion
                </p>
            </motion.div>

            {/* Progress Dots */}
            <div className="progress-dots">
                {STEPS.map((_, i) => (
                    <div
                        key={i}
                        className={`dot ${i === stepIndex ? 'active' : ''} ${i < stepIndex ? 'completed' : ''}`}
                    />
                ))}
            </div>

            {/* Step Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStep}
                    className="onboarding-card"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.3 }}
                >
                    <div style={{ textAlign: 'center', marginBottom: 24 }}>
                        <span style={{ fontSize: 48 }}>{config.emoji}</span>
                        <h2 className="heading-md" style={{ marginTop: 12 }}>{config.title}</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                            {config.subtitle}
                        </p>
                    </div>

                    {/* Age */}
                    {currentStep === 'age' && (
                        <input
                            className="input-field"
                            type="number"
                            placeholder="Enter your age"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            min={1}
                            max={120}
                            autoFocus
                        />
                    )}

                    {/* Height */}
                    {currentStep === 'height' && (
                        <input
                            className="input-field"
                            type="number"
                            placeholder="Height in cm (e.g. 170)"
                            value={height}
                            onChange={(e) => setHeight(e.target.value)}
                            min={50}
                            max={300}
                            autoFocus
                        />
                    )}

                    {/* Weight */}
                    {currentStep === 'weight' && (
                        <input
                            className="input-field"
                            type="number"
                            placeholder="Weight in kg (e.g. 65)"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            min={10}
                            max={500}
                            autoFocus
                        />
                    )}

                    {/* Gender */}
                    {currentStep === 'gender' && (
                        <div className="gender-grid">
                            {([
                                { value: 'male' as Gender, icon: '♂️', label: 'Male' },
                                { value: 'female' as Gender, icon: '♀️', label: 'Female' },
                                { value: 'other' as Gender, icon: '⚧️', label: 'Other' },
                            ]).map((opt) => (
                                <button
                                    key={opt.value}
                                    className={`gender-option ${gender === opt.value ? 'selected' : ''}`}
                                    onClick={() => setGender(opt.value)}
                                >
                                    <span style={{ fontSize: 28 }}>{opt.icon}</span>
                                    <span>{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Health Sync */}
                    {currentStep === 'health_sync' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <button
                                className={`btn-${healthSync ? 'primary' : 'secondary'}`}
                                onClick={() => setHealthSync(true)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                            >
                                ✅ Allow health data sync
                            </button>
                            <button
                                className={`btn-${!healthSync ? 'primary' : 'secondary'}`}
                                onClick={() => setHealthSync(false)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                            >
                                ⏭ Skip for now
                            </button>
                            <p style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'center', marginTop: 4 }}>
                                Allow health data so insights become smarter.
                            </p>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                        {stepIndex > 0 && (
                            <button className="btn-secondary" onClick={handleBack} style={{ width: 'auto', padding: '14px 24px' }}>
                                ←
                            </button>
                        )}
                        <button
                            className="btn-primary"
                            disabled={!canProceed()}
                            onClick={handleNext}
                            style={{ flex: 1 }}
                        >
                            {stepIndex === STEPS.length - 1 ? 'Get Started 🚀' : 'Next →'}
                        </button>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
