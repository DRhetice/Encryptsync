'use client';

import { Trash2 } from 'lucide-react';
import { VaultItem } from '@/lib/storage';
import { VaultIcon } from '@/lib/vaultIcons';
import SecurityBar from './SecurityBar';

interface VaultCardProps {
  vault: VaultItem;
  onAccess: (vault: VaultItem) => void;
  onDelete: (id: string) => void;
  isActive?: boolean;
}

export default function VaultCard({ vault, onAccess, onDelete, isActive = false }: VaultCardProps) {
  const date = new Date(vault.createdAt).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: '2-digit',
  });

  return (
    <div
      className="glass-panel rounded-[0.5rem] p-4 flex flex-col gap-3 transition-all duration-200 hover:border-[rgba(0,242,255,0.2)] active:scale-[0.99]"
      style={{ border: isActive ? '1px solid rgba(68,246,163,0.4)' : '1px solid var(--border)' }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-shrink-0" style={{ color: 'var(--cyan)' }}>
            <VaultIcon name={vault.icon || 'folder_special'} size={20} color="#00f2ff" />
          </div>
          <div className="min-w-0">
            <p
              className="text-sm font-semibold truncate"
              style={{ color: 'var(--text)', fontFamily: 'Space Grotesk, sans-serif' }}
            >
              {vault.name}
            </p>
            <p
              className="text-[10px]"
              style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
            >
              {date}
            </p>
          </div>
        </div>
        <div className="flex gap-1 flex-shrink-0 ml-2">
          <span
            className="text-[9px] px-1.5 py-0.5 rounded-sm font-medium uppercase tracking-wider"
            style={{ background: 'rgba(0,242,255,0.1)', color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}
          >
            ROT-{(vault.offsetLetter.charCodeAt(0) - 64) % 26}
          </span>
          {isActive && (
            <span
              className="text-[9px] px-1.5 py-0.5 rounded-sm font-medium uppercase tracking-wider"
              style={{ background: 'rgba(68,246,163,0.15)', color: 'var(--green)', fontFamily: 'Manrope, sans-serif', border: '1px solid rgba(68,246,163,0.3)' }}
            >
              ACTIF
            </span>
          )}
        </div>
      </div>

      <SecurityBar
        label="Vault Integrity"
        color="#00f2ff"
        initialValue={88 + Math.floor(vault.id.charCodeAt(0) % 12)}
        animate={false}
      />

      <div className="flex gap-2 mt-1">
        <button
          onClick={() => onAccess(vault)}
          className="flex-1 py-1.5 rounded-[0.25rem] text-xs font-medium transition-all duration-200 hover:bg-[rgba(0,242,255,0.15)]"
          style={{
            border: '1px solid rgba(0,242,255,0.4)',
            color: 'var(--cyan)',
            fontFamily: 'Manrope, sans-serif',
          }}
        >
          Accéder
        </button>
        <button
          onClick={() => onDelete(vault.id)}
          aria-label={`Supprimer ${vault.name}`}
          className="px-3 py-1.5 rounded-[0.25rem] text-xs font-medium transition-all duration-200 hover:bg-[rgba(255,180,171,0.1)] flex items-center justify-center"
          style={{
            border: '1px solid rgba(255,180,171,0.2)',
            color: 'var(--red)',
            fontFamily: 'Manrope, sans-serif',
          }}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
