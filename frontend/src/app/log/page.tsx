'use client';

import { motion } from 'framer-motion';
import { useSugarStore } from '../../store/useSugarStore';
import { SugarType } from '../../types';

const TYPE_ICONS: Record<SugarType, string> = {
    chai: '☕',
    cold_drink: '🥤',
    sweet: '🍬',
    packaged_snack: '🍪',
    custom: '✏️',
};

const TYPE_LABELS: Record<SugarType, string> = {
    chai: 'Chai',
    cold_drink: 'Cold Drink',
    sweet: 'Sweet',
    packaged_snack: 'Packaged Snack',
    custom: 'Custom',
};

function formatTime(isoStr: string): string {
    const date = new Date(isoStr);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDate(isoStr: string): string {
    const date = new Date(isoStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

interface GroupedEvents {
    date: string;
    events: typeof useSugarStore extends (s: infer S) => unknown ? S extends { events: infer E } ? E extends (infer Item)[] ? Item[] : never : never : never;
}

export default function LogHistoryPage() {
    const events = useSugarStore((s) => s.events);

    // Group events by date, most recent first
    const sortedEvents = [...events].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const grouped: { date: string; items: typeof sortedEvents }[] = [];
    for (const event of sortedEvents) {
        const dateLabel = formatDate(event.timestamp);
        const existing = grouped.find((g) => g.date === dateLabel);
        if (existing) {
            existing.items.push(event);
        } else {
            grouped.push({ date: dateLabel, items: [event] });
        }
    }

    return (
        <div className="page-container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h1 className="heading-lg" style={{ marginBottom: 4 }}>History</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                    Your sugar intake timeline
                </p>

                {events.length === 0 ? (
                    <div className="glass-card" style={{ padding: 32, textAlign: 'center' }}>
                        <span style={{ fontSize: 48 }}>📋</span>
                        <p className="heading-sm" style={{ marginTop: 12 }}>No logs yet</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                            Tap the + button to log your first sugar intake
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {grouped.map((group) => (
                            <div key={group.date}>
                                <p style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: 'var(--text-muted)',
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                }}>
                                    {group.date}
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {group.items.map((event, i) => (
                                        <motion.div
                                            key={event.id}
                                            className="glass-card"
                                            style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                        >
                                            <span style={{ fontSize: 28 }}>{TYPE_ICONS[event.sugarType]}</span>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ fontWeight: 600, fontSize: 14 }}>
                                                    {TYPE_LABELS[event.sugarType]}
                                                </p>
                                                <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                                                    {formatTime(event.timestamp)}
                                                </p>
                                            </div>
                                            <span
                                                className={`severity-${event.intensity}`}
                                                style={{
                                                    padding: '3px 10px',
                                                    borderRadius: 'var(--radius-full)',
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                {event.intensity}
                                            </span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
