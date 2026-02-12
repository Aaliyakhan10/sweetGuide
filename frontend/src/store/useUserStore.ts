import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Gender, OnboardingData } from '../types';
import { getDeviceUUID } from '../utils/uuid';

interface UserState {
    uuid: string;
    age: number;
    height: number;
    weight: number;
    gender: Gender;
    bmi: number;
    isLoggedIn: boolean;
    isOnboarded: boolean;
    healthSyncEnabled: boolean;

    // Actions
    initAnonymousUser: () => void;
    completeOnboarding: (data: OnboardingData) => void;
    updateProfile: (data: Partial<OnboardingData>) => void;
    reset: () => void;
}

function calculateBMI(weight: number, heightCm: number): number {
    const heightM = heightCm / 100;
    if (heightM <= 0) return 0;
    return Math.round((weight / (heightM * heightM)) * 10) / 10;
}

export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            uuid: '',
            age: 0,
            height: 0,
            weight: 0,
            gender: 'other' as Gender,
            bmi: 0,
            isLoggedIn: false,
            isOnboarded: false,
            healthSyncEnabled: false,

            initAnonymousUser: () => {
                const uuid = getDeviceUUID();
                set({ uuid });
            },

            completeOnboarding: (data) => {
                set({
                    age: data.age,
                    height: data.height,
                    weight: data.weight,
                    gender: data.gender,
                    bmi: calculateBMI(data.weight, data.height),
                    healthSyncEnabled: data.healthSyncEnabled,
                    isOnboarded: true,
                });
            },

            updateProfile: (data) => {
                set((state) => {
                    const height = data.height ?? state.height;
                    const weight = data.weight ?? state.weight;
                    return {
                        ...data,
                        bmi: calculateBMI(weight, height),
                    };
                });
            },

            reset: () => {
                set({
                    uuid: '',
                    age: 0,
                    height: 0,
                    weight: 0,
                    gender: 'other',
                    bmi: 0,
                    isLoggedIn: false,
                    isOnboarded: false,
                    healthSyncEnabled: false,
                });
            },
        }),
        { name: 'sweetshield-user' }
    )
);
