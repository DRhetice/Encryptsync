'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Terminal, KeyRound, Lock, LockOpen, FolderKey, BookOpen } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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
  { href: '/demo',    label: 'Demo',      Icon: BookOpen  },
];

export default function TopAppBar() {
  const pathname = usePathname();

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 md:px-6"
      style={{
        background: 'rgba(5, 7, 10, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mr-6 md:mr-8 flex-shrink-0">
        <Terminal size={22} color="#00f2ff" />
        <span
          className="text-[#00f2ff] font-bold tracking-tighter text-base md:text-lg"
          style={{ fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.04em' }}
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
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors rounded-[0.25rem] ${
                active
                  ? 'text-[#00f2ff] border-b-2 border-[#00f2ff]'
                  : 'text-[#849495] hover:text-[#e1fdff]'
              }`}
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Avatar */}
      <div className="ml-auto flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
          style={{
            background: 'linear-gradient(135deg, #00f2ff22, #44f6a322)',
            border: '1px solid rgba(0,242,255,0.3)',
            color: '#00f2ff',
            fontFamily: 'Space Grotesk, sans-serif',
          }}
        >
          CS
        </div>
      </div>
    </header>
  );
}
