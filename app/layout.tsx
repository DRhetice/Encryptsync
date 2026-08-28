import type { Metadata, Viewport } from 'next';
import './globals.css';
import TopAppBar from '@/components/TopAppBar';
import BottomNavBar from '@/components/BottomNavBar';
import { ToastProvider } from '@/components/Toast';
import { ThemeProvider } from '@/components/ThemeContext';
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration';
import InstallPrompt from '@/components/InstallPrompt';

export const metadata: Metadata = {
  title: 'CRYPTOSYNC — Chiffrement Personnel',
  description: 'Chiffrement César dynamique — 100% local, aucune donnée envoyée',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'CRYPTOSYNC',
    startupImage: '/splash.png',
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192x192.png',  sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
    'msapplication-TileColor': '#05070A',
    'msapplication-TileImage': '/icon-144x144.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#05070A',
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <ServiceWorkerRegistration />
        <ThemeProvider>
          <ToastProvider>
          {/* Fond décoratif fixe */}
          <div
            className="fixed inset-0 pointer-events-none z-0 bg-grid-overlay"
            aria-hidden="true"
          />
          {/* Orbe cyan top-left */}
          <div
            className="fixed pointer-events-none z-0"
            aria-hidden="true"
            style={{
              top: '-20%',
              left: '-10%',
              width: 600,
              height: 600,
              background: 'radial-gradient(circle, rgba(0,242,255,0.05) 0%, transparent 70%)',
            }}
          />
          {/* Orbe emerald bottom-right */}
          <div
            className="fixed pointer-events-none z-0"
            aria-hidden="true"
            style={{
              bottom: '-20%',
              right: '-10%',
              width: 500,
              height: 500,
              background: 'radial-gradient(circle, rgba(68,246,163,0.04) 0%, transparent 70%)',
            }}
          />

          <TopAppBar />

          <main
            className="relative z-10 min-h-screen"
            style={{ paddingTop: 64, paddingBottom: 80 }}
          >
            {children}
          </main>

          <BottomNavBar />
          <InstallPrompt />
        </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
