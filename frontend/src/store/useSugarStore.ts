import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SugarEvent, SugarType, Intensity } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface SugarState {
    events: SugarEvent[];
    todayCount: number;
    weeklyFrequency: number; // 7-day rolling

    // Actions
    logSugar: (sugarType: SugarType, intensity: Intensity) => SugarEvent;
    getTodayEvents: () => SugarEvent[];
    clearEvents: () => void;
}

function isToday(dateStr: string): boolean {
    const date = new Date(dateStr);
    const now = new Date();
    return date.toDateString() === now.toDateString();
}

function isWithinDays(dateStr: string, days: number): boolean {
    const date = new Date(dateStr);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return date >= cutoff;
}

function estimateSugarLevel(intensity: Intensity) {
    return intensity; // direct mapping for now
}

export const useSugarStore = create<SugarState>()(
    persist(
        (set, get) => ({
            events: [],
            todayCount: 0,
            weeklyFrequency: 0,

            logSugar: (sugarType, intensity) => {
                const event: SugarEvent = {
                    id: uuidv4(),
                    userId: '',
                    timestamp: new Date().toISOString(),
                    sugarType,
                    intensity,
                    estimatedSugarLevel: estimateSugarLevel(intensity),
                };

                set((state) => {
                    const updatedEvents = [...state.events, event];
                    return {
                        events: updatedEvents,
                        todayCount: updatedEvents.filter((e) => isToday(e.timestamp)).length,
                        weeklyFrequency: updatedEvents.filter((e) => isWithinDays(e.timestamp, 7)).length,
                    };
                });

                return event;
            },

            getTodayEvents: () => {
                return get().events.filter((e) => isToday(e.timestamp));
            },

            clearEvents: () => set({ events: [], todayCount: 0, weeklyFrequency: 0 }),
        }),
        { name: 'sweetshield-sugar' }
    )
);
