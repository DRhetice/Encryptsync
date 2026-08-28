import type { Metadata } from 'next';
import P2PShare from '@/components/P2PShare';

export const metadata: Metadata = {
  title: 'CRYPTOSYNC — Partage P2P',
  description: 'Partagez des messages chiffrés en peer-to-peer via WebRTC',
};

export default function SharePage() {
  return (
    <div className="px-4 md:px-12 lg:px-[48px] py-8 max-w-[1400px] mx-auto">
      <div className="mb-8 fade-up fade-up-1">
        <h1
          className="text-2xl md:text-4xl font-bold mb-3"
          style={{ fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.04em', color: 'var(--text)' }}
        >
          Partage <span style={{ color: 'var(--cyan)' }}>P2P</span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
          Échangez des messages chiffrés directement entre appareils — aucune donnée ne passe par un serveur.
        </p>
      </div>
      <div className="fade-up fade-up-2">
        <P2PShare />
      </div>
    </div>
  );
}
