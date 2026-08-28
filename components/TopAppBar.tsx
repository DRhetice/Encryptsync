'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Terminal, KeyRound, Lock, LockOpen, FolderKey, BookOpen, Sun, Moon, Users } from 'lucide-react';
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

export default function TopAppBar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 md:px-6"
      style={{
        background: theme === 'dark' ? 'rgba(5, 7, 10, 0.85)' : 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: `1px solid var(--border)`,
      }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mr-6 md:mr-8 flex-shrink-0">
        <Terminal size={22} style={{ color: 'var(--cyan)' }} />
        <span
          className="font-bold tracking-tighter text-base md:text-lg"
          style={{ fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.04em', color: 'var(--cyan)' }}
        >
          CRYPTOSYNC
        </span>
      </Link>

      {/* Desktop nav */}
      <nav className="hidden md:flex items-center gap-1 flex-1">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors rounded-[0.25rem]"
              style={{
                fontFamily: 'Manrope, sans-serif',
                color: active ? 'var(--cyan)' : 'var(--text-muted)',
                borderBottom: active ? '2px solid var(--cyan)' : '2px solid transparent',
              }}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Actions */}
      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-[0.25rem] transition-colors"
          style={{ color: 'var(--text-muted)' }}
          aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
          style={{
            background: 'linear-gradient(135deg, var(--cyan-bg-strong), var(--green-bg-strong))',
            border: '1px solid var(--cyan-border)',
            color: 'var(--cyan)',
            fontFamily: 'Space Grotesk, sans-serif',
          }}
        >
          CS
        </div>
      </div>
    </header>
  );
}
