'use client';

import { useEffect, useRef } from 'react';

interface KeySelectorProps {
  selected: string;
  onChange: (letter: string) => void;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function KeySelector({ selected, onChange }: KeySelectorProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectedIdx = LETTERS.indexOf(selected);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const itemWidth = 72;
    const containerWidth = container.clientWidth;
    const scrollTo = selectedIdx * itemWidth - containerWidth / 2 + itemWidth / 2;
    container.scrollTo({ left: scrollTo, behavior: 'smooth' });
  }, [selectedIdx]);

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto snap-scroll pb-2 px-4"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      {LETTERS.map((letter, i) => {
        const dist = Math.abs(i - selectedIdx);
        const isActive = dist === 0;
        const scale = isActive ? 1 : dist === 1 ? 0.8 : dist === 2 ? 0.65 : 0.5;
        const opacity = isActive ? 1 : dist === 1 ? 0.7 : dist === 2 ? 0.45 : 0.25;

        return (
          <button
            key={letter}
            onClick={() => onChange(letter)}
            className={`snap-center flex-shrink-0 flex flex-col items-center justify-center rounded-[0.5rem] border transition-all duration-200 ${
              isActive ? 'cyber-border-active' : 'border-transparent'
            }`}
            style={{
              width: 64,
              height: 72,
              transform: `scale(${scale})`,
              opacity,
              background: isActive ? 'var(--cyan-bg)' : 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
            }}
          >
            <span
              className="font-bold"
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: isActive ? 28 : 20,
                color: isActive ? 'var(--cyan)' : 'var(--text-secondary)',
                lineHeight: 1,
              }}
            >
              {letter}
            </span>
            {isActive && (
              <span
                className="text-[9px] mt-1 uppercase tracking-widest"
                style={{ color: '#00f2ff99', fontFamily: 'Manrope, sans-serif' }}
              >
                {String(LETTERS.indexOf(letter) + 1).padStart(2, '0')}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
