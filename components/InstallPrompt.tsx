'use client';

import { useEffect, useState } from 'react';
import { X, Zap, Lock, Gauge, Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [isIOS] = useState(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent;
    return /iphone|ipad|ipod/i.test(ua) && !('MSStream' in window);
  });
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem('pwa-dismissed') === '1';
    } catch { /* stockage bloqué */ }
    if (dismissed) return;

    if (window.matchMedia('(display-mode: standalone)').matches) return;

    const standalone = ('standalone' in navigator) && (navigator as unknown as { standalone: boolean }).standalone;
    if (isIOS && !standalone) {
      const timer = setTimeout(() => setShow(true), 3000);
      return () => clearTimeout(timer);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => setShow(true), 2000);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [isIOS]);

  function handleDismiss() {
    try {
      sessionStorage.setItem('pwa-dismissed', '1');
    } catch { /* stockage bloqué */ }
    setShow(false);
    setIsDismissed(true);
  }

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShow(false);
      setDeferredPrompt(null);
    }
  }

  if (!show || isDismissed) return null;

  const features = [
    { Icon: Zap,      text: 'Fonctionne hors ligne' },
    { Icon: Lock,     text: 'Chiffrement 100% local' },
    { Icon: Gauge,    text: 'Démarrage instantané'   },
  ];

  return (
    <div
      data-testid="install-prompt"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-[340px] z-[150]"
      style={{ animation: 'fade-up 0.4s ease forwards' }}
    >
      <div
        className="glass-panel rounded-[0.5rem] p-4 glow-cyan"
        style={{
          border: '1px solid rgba(0,242,255,0.25)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 0 20px rgba(0,242,255,0.1)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-[0.25rem] flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, rgba(0,242,255,0.15), rgba(68,246,163,0.08))', border: '1px solid rgba(0,242,255,0.3)' }}
            >
              <span
                className="font-bold text-sm"
                style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#00f2ff', letterSpacing: '-0.03em' }}
              >
                CS
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#e1e2e7' }}>
                Installer CRYPTOSYNC
              </p>
              <p className="text-[11px]" style={{ color: '#849495', fontFamily: 'Manrope, sans-serif' }}>
                Accès rapide depuis l&apos;écran d&apos;accueil
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 rounded hover:bg-[rgba(255,255,255,0.05)] flex-shrink-0"
            aria-label="Fermer"
          >
            <X size={18} color="#849495" />
          </button>
        </div>

        {/* Features */}
        <div className="flex flex-col gap-1.5 mb-4">
          {features.map(({ Icon, text }) => (
            <div key={text} className="flex items-center gap-2">
              <Icon size={14} color="#44f6a3" />
              <span className="text-xs" style={{ color: '#b9cacb', fontFamily: 'Manrope, sans-serif' }}>{text}</span>
            </div>
          ))}
        </div>

        {isIOS ? (
          <div
            className="p-3 rounded-[0.25rem] mb-3"
            style={{ background: 'rgba(0,242,255,0.06)', border: '1px solid rgba(0,242,255,0.15)' }}
          >
            <p className="text-xs font-medium mb-2" style={{ color: '#00f2ff', fontFamily: 'Space Grotesk, sans-serif' }}>
              Installation iOS :
            </p>
            <ol className="flex flex-col gap-1">
              {[
                'Appuyer sur le bouton Partager',
                'Défiler et sélectionner "Sur l\'écran d\'accueil"',
                'Appuyer sur "Ajouter"',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
                    style={{ background: 'rgba(0,242,255,0.15)', color: '#00f2ff', fontFamily: 'Space Grotesk, sans-serif' }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-[11px]" style={{ color: '#b9cacb', fontFamily: 'Manrope, sans-serif' }}>{step}</span>
                </li>
              ))}
            </ol>
            <button
              onClick={handleDismiss}
              className="w-full mt-3 py-2 rounded-[0.25rem] text-xs font-medium transition-colors hover:bg-[rgba(255,255,255,0.05)]"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#849495', fontFamily: 'Manrope, sans-serif' }}
            >
              Compris
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleInstall}
              className="btn-shimmer flex-1 py-2.5 rounded-[0.25rem] font-semibold text-sm flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90"
              style={{
                background: 'linear-gradient(135deg, #00f2ff, #44f6a3)',
                color: '#00363a',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              <Download size={16} />
              Installer
            </button>
            <button
              onClick={handleDismiss}
              className="px-4 py-2.5 rounded-[0.25rem] text-xs font-medium transition-colors hover:bg-[rgba(255,255,255,0.05)]"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#849495', fontFamily: 'Manrope, sans-serif' }}
            >
              Plus tard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
