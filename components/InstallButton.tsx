'use client';

import { useEffect, useState } from 'react';
import { Download, Check } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallButton({ className = '' }: { className?: string }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches;
  });
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    if (isStandalone) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [isStandalone]);

  const isSupported = deferredPrompt !== null;

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') { setInstalled(true); setDeferredPrompt(null); }
  }

  if (installed) return null;

  return (
    <button
      onClick={handleInstall}
      disabled={!isSupported}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-[0.375rem] font-semibold text-xs transition-all ${className}`}
      style={{
        background: isSupported
          ? 'linear-gradient(135deg, rgba(0,242,255,0.15), rgba(68,246,163,0.1))'
          : 'rgba(255,255,255,0.04)',
        border: `1px solid ${isSupported ? 'rgba(0,242,255,0.3)' : 'rgba(255,255,255,0.06)'}`,
        color: isSupported ? '#00f2ff' : '#849495',
        fontFamily: 'Space Grotesk, sans-serif',
        cursor: isSupported ? 'pointer' : 'not-allowed',
        opacity: isSupported ? 1 : 0.5,
      }}
      title={isSupported ? 'Installer CRYPTOSYNC sur votre appareil' : 'Installation non disponible sur ce navigateur'}
    >
      <Download size={14} />
      {isSupported ? 'Installer l\'app' : 'Installation non supportée'}
    </button>
  );
}

export function InstalledBadge() {
  const [installed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches;
  });

  if (!installed) return null;

  return (
    <span
      className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider"
      style={{ background: 'rgba(68,246,163,0.1)', color: '#44f6a3', border: '1px solid rgba(68,246,163,0.25)', fontFamily: 'Manrope, sans-serif' }}
    >
      <Check size={10} /> Installée
    </span>
  );
}
