'use client';

import { useState, useEffect } from 'react';
import { History, Trash2, Lock, LockOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { getHistory, clearHistory, HistoryEntry } from '@/lib/historyStore';

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'à l\'instant';
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)}min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)}h`;
  return `il y a ${Math.floor(diff / 86400)}j`;
}

export default function HistoryPanel() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(getHistory());
    const interval = setInterval(() => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEntries(getHistory());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  if (entries.length === 0) return null;

  const visible = expanded ? entries : entries.slice(0, 3);

  return (
    <div className="rounded-[0.375rem] overflow-hidden" style={{ background: 'var(--bg-panel-solid)', border: '1px solid var(--border)' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
        style={{ borderBottom: expanded ? '1px solid var(--border)' : 'none' }}
      >
        <div className="flex items-center gap-2">
          <History size={14} style={{ color: 'var(--cyan)' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Historique ({entries.length})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); clearHistory(); setEntries([]); }}
            className="p-1 rounded-sm transition-colors hover:opacity-80"
            style={{ color: 'var(--text-faint)' }}
            aria-label="Vider l'historique"
          >
            <Trash2 size={13} />
          </button>
          {expanded ? <ChevronUp size={14} style={{ color: 'var(--text-faint)' }} /> : <ChevronDown size={14} style={{ color: 'var(--text-faint)' }} />}
        </div>
      </div>

      {/* Entries */}
      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {visible.map((entry) => (
          <div key={entry.id} className="px-4 py-2.5 flex items-start gap-3" style={{ background: 'var(--bg-panel-solid)' }}>
            <div
              className="mt-0.5 p-1.5 rounded-sm flex-shrink-0"
              style={{
                background: entry.mode === 'encrypt' ? 'var(--cyan-bg)' : 'var(--green-bg)',
                color: entry.mode === 'encrypt' ? 'var(--cyan)' : 'var(--green)',
              }}
            >
              {entry.mode === 'encrypt' ? <Lock size={12} /> : <LockOpen size={12} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-faint)', fontFamily: 'Manrope, sans-serif' }}>
                  {entry.mode === 'encrypt' ? 'Chiffré' : 'Déchiffré'}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-sm" style={{ background: 'var(--bg-panel-hover)', color: 'var(--text-muted)', fontFamily: 'Space Grotesk, sans-serif' }}>
                  {entry.protocol}
                </span>
                <span className="text-[9px] ml-auto flex-shrink-0" style={{ color: 'var(--text-faint)', fontFamily: 'Manrope, sans-serif' }}>
                  {timeAgo(entry.timestamp)}
                </span>
              </div>
              <p className="text-xs truncate" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                {entry.inputPreview}
              </p>
              <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'Space Grotesk, monospace', fontSize: '10px' }}>
                → {entry.outputPreview}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
