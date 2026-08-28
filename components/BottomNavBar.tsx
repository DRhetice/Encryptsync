'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { KeyRound, Lock, LockOpen, FolderKey, BookOpen, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTheme } from '@/components/ThemeContext';

interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/',        label: 'Generator', Icon: KeyRound  },
  { href: '/encrypt', label: 'Encrypt',   Icon: Lock      },
  { href: '/decrypt', label: 'Decrypt',   Icon: LockOpen  },
  { href: '/vault',   label: 'Vault',     Icon: FolderKey },
  { href: '/share',   label: 'P2P',       Icon: Users     },
  { href: '/demo',    label: 'Demo',      Icon: BookOpen  },
];

export default function BottomNavBar() {
  const pathname = usePathname();
  const { theme } = useTheme();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-stretch"
      style={{
        background: theme === 'dark' ? 'rgba(5, 7, 10, 0.9)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--border)',
        boxShadow: 'var(--shadow)',
        height: 64,
      }}
    >
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
            style={{
              color: active ? 'var(--cyan)' : 'var(--text-faint)',
              filter: active ? 'drop-shadow(0 0 8px rgba(0,242,255,0.4))' : 'none',
            }}
          >
            <Icon size={22} />
            <span
              className="text-[10px] font-medium"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
