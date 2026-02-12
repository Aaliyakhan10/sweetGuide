'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
    { href: '/dashboard', icon: '🏠', label: 'Home' },
    { href: '/insights', icon: '💡', label: 'Insights' },
    { href: '/log', icon: '📊', label: 'History' },
    { href: '/profile', icon: '👤', label: 'Profile' },
];

export default function BottomNav() {
    const pathname = usePathname();

    // Hide nav on onboarding
    if (pathname?.startsWith('/onboarding')) return null;

    return (
        <nav className="bottom-nav">
            {NAV_ITEMS.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item ${pathname === item.href ? 'active' : ''}`}
                >
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                </Link>
            ))}
        </nav>
    );
}
