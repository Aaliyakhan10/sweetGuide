'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import BottomNav from '@/components/BottomNav';
import RewardAnimation from '@/components/RewardAnimation';
import SugarLogSheet from '@/components/SugarLogSheet';
import { useUserStore } from '@/store/useUserStore';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { isOnboarded, initAnonymousUser } = useUserStore();
    const [sheetOpen, setSheetOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        initAnonymousUser();
    }, [initAnonymousUser]);

    useEffect(() => {
        if (mounted && !isOnboarded && pathname !== '/onboarding') {
            router.replace('/onboarding');
        }
    }, [mounted, isOnboarded, pathname, router]);

    // Don't render until hydration is complete to avoid mismatch
    if (!mounted) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--bg-primary)',
            }}>
                <div style={{
                    fontFamily: 'Outfit, sans-serif',
                    fontSize: 28,
                    fontWeight: 800,
                    background: 'var(--gradient-accent)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    SweetShield
                </div>
            </div>
        );
    }

    const showNav = pathname !== '/onboarding';

    return (
        <>
            {children}
            {showNav && (
                <>
                    <button className="fab animate-pulse-glow" onClick={() => setSheetOpen(true)}>
                        +
                    </button>
                    <BottomNav />
                </>
            )}
            <SugarLogSheet isOpen={sheetOpen} onClose={() => setSheetOpen(false)} />
            <RewardAnimation />
        </>
    );
}
