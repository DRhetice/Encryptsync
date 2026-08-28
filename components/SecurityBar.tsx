'use client';

import { useEffect, useState } from 'react';

interface SecurityBarProps {
  label?: string;
  color?: string;
  initialValue?: number;
  animate?: boolean;
}

const SEGMENTS = 20;

export default function SecurityBar({
  label = 'Security Level',
  color = 'var(--cyan)',
  initialValue = 87,
  animate = true,
}: SecurityBarProps) {
  const base = Math.max(0, Math.min(100, Math.round(initialValue)));
  const [jitter, setJitter] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const interval = setInterval(() => {
      setJitter(j => j + (Math.random() - 0.5) * 4);
    }, 2000);
    return () => clearInterval(interval);
  }, [animate]);

  const minBound = Math.min(70, base);
  const value = animate
    ? Math.max(minBound, Math.min(100, base + jitter))
    : base;
  const filled = Math.round((value / 100) * SEGMENTS);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span
          className="text-[11px] font-medium uppercase tracking-widest"
          style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
        >
          {label}
        </span>
        <span
          className="text-[11px] font-bold"
          style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}
        >
          {Math.round(value)}%
        </span>
      </div>
      <div className="flex gap-[3px]">
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <div
            key={i}
            data-filled={i < filled ? 'true' : 'false'}
            className="flex-1 h-1.5 rounded-[1px] transition-all duration-500"
            style={{
              background: i < filled ? color : 'rgba(128,128,128,0.12)',
              opacity: i < filled ? (1 - (filled - i) * 0.02) : 1,
              boxShadow: i === filled - 1 && i < filled ? `0 0 6px ${color}88` : 'none',
            }}
          />
        ))}
      </div>
    </div>
  );
}
