'use client';

import { useEffect, useState } from 'react';
import { Settings2, Activity, Tag, Radar, Shield, KeyRound, Share2, Copy } from 'lucide-react';
import KeySelector from '@/components/KeySelector';
import SecurityBar from '@/components/SecurityBar';
import { useToast } from '@/components/Toast';
import { calculateShift, generateStyleCode, generateStreamKey } from '@/lib/cipherEngine';
import { getActiveLetter, setActiveLetter, setActiveKey } from '@/lib/storage';
import { copyToClipboard, shareKey } from '@/lib/exportKey';

export default function GeneratorPage() {
  const [letter, setLetter] = useState('A');
  const { showToast } = useToast();

  // Lecture post-hydratation volontaire : évite un mismatch SSR/localStorage
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLetter(getActiveLetter());
  }, []);

  const shift = calculateShift(letter);
  const streamKey = generateStreamKey(letter, shift);
  const styleCode = generateStyleCode(letter, letter);

  function handleLetterChange(l: string) {
    setLetter(l);
    setActiveLetter(l);
    setActiveKey(l);
  }

  async function handleCopy() {
    await copyToClipboard(styleCode);
    showToast('Copié !', 'success');
  }

  async function handleExport() {
    try {
      await shareKey(letter, styleCode);
      showToast('Clé partagée !', 'success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      await copyToClipboard(`CRYPTOSYNC Key: ${letter} | Style: ${styleCode}`);
      showToast('Copié dans le presse-papier', 'info');
    }
  }

  return (
    <div className="px-4 md:px-12 lg:px-[48px] py-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8 fade-up fade-up-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span
            className="text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest font-medium"
            style={{ background: 'rgba(0,242,255,0.1)', color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}
          >
            v1.0 STABLE
          </span>
          <span
            className="text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest font-medium"
            style={{ background: 'rgba(68,246,163,0.1)', color: '#44f6a3', fontFamily: 'Manrope, sans-serif' }}
          >
            LOCAL ONLY
          </span>
        </div>
        <h1
          className="text-3xl md:text-4xl font-bold tracking-tight mb-1"
          style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}
        >
          KEY_GENERATOR
        </h1>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif', fontSize: 14 }}>
          Sélectionnez une lettre de décalage pour générer votre clé de chiffrement personnalisée.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Colonne gauche — 7/12 */}
        <div className="lg:col-span-7 flex flex-col gap-5">

          {/* INITIAL_OFFSET_CONFIG */}
          <div className="glass-panel rounded-[0.5rem] p-5 fade-up fade-up-2">
            <div className="flex items-center gap-2 mb-1">
              <Settings2 size={18} color="#00f2ff" />
              <span
                className="text-[11px] uppercase tracking-widest font-semibold"
                style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
              >
                INITIAL_OFFSET_CONFIG
              </span>
            </div>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
              La lettre sélectionnée détermine le décalage initial. Partagez cette lettre avec votre correspondant.
            </p>

            <KeySelector selected={letter} onChange={handleLetterChange} />

            <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
              <span
                className="text-xs"
                style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
              >
                Décalage calculé
              </span>
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-[0.25rem]"
                style={{ background: 'var(--cyan-bg)', border: '1px solid rgba(0,242,255,0.2)' }}
              >
                <span
                  className="text-sm font-bold"
                  style={{ color: 'var(--cyan)', fontFamily: 'Space Grotesk, sans-serif' }}
                >
                  Selected Offset : {letter} = {shift}
                </span>
              </div>
            </div>
          </div>

          {/* LIVE_KEY_STREAM */}
          <div className="glass-panel rounded-[0.5rem] p-5 relative overflow-hidden fade-up fade-up-3">
            {/* Watermark */}
            <div className="absolute right-4 top-4 pointer-events-none select-none" style={{ opacity: 0.06 }}>
              <KeyRound size={80} color="#00f2ff" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Activity size={18} color="#44f6a3" />
              <span
                className="text-[11px] uppercase tracking-widest font-semibold"
                style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
              >
                LIVE_KEY_STREAM
              </span>
            </div>

            <p
              className="text-xl font-bold tracking-widest mb-3 break-all"
              style={{ fontFamily: 'monospace', color: 'var(--cyan)', letterSpacing: '0.08em' }}
            >
              {streamKey}
            </p>

            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm"
              style={{ background: 'rgba(0,242,255,0.1)', border: '1px solid rgba(0,242,255,0.2)' }}
            >
              <span
                className="text-[10px] font-bold uppercase tracking-widest"
                style={{ color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}
              >
                ROT-{shift} OFFSET
              </span>
            </div>
          </div>

        </div>

        {/* Colonne droite — 5/12 */}
        <div className="lg:col-span-5 flex flex-col gap-5">

          {/* CODE DE STYLE */}
          <div className="glass-panel glow-cyan rounded-[0.5rem] p-5 fade-up fade-up-2">
            <div className="flex items-center gap-2 mb-3">
              <Tag size={18} color="#00f2ff" />
              <span
                className="text-[11px] uppercase tracking-widest font-semibold"
                style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
              >
                CODE DE STYLE
              </span>
            </div>

            <div className="flex items-center justify-between mb-4 gap-2">
              <p
                className="text-lg font-bold break-all"
                style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#e1fdff', letterSpacing: '-0.02em' }}
              >
                {styleCode}
              </p>
              <button
                onClick={handleCopy}
                aria-label="Copier le code de style"
                className="p-2 rounded-[0.25rem] transition-colors hover:bg-[rgba(0,242,255,0.1)] flex-shrink-0"
                title="Copier"
              >
                <Copy size={18} color="#00f2ff" />
              </button>
            </div>

            <button
              onClick={handleExport}
              className="btn-shimmer w-full py-3 rounded-[0.25rem] font-semibold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
              style={{
                background: 'linear-gradient(135deg, #00f2ff, #44f6a3)',
                color: '#00363a',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              <Share2 size={18} />
              EXPORT PROTOCOL
            </button>
          </div>

          {/* SECURITY_SCANNER */}
          <div className="glass-panel rounded-[0.5rem] p-5 flex flex-col gap-4 fade-up fade-up-3">
            <div className="flex items-center gap-2 mb-1">
              <Radar size={18} color="#44f6a3" className="radar-pulse" />
              <span
                className="text-[11px] uppercase tracking-widest font-semibold"
                style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
              >
                SECURITY_SCANNER
              </span>
            </div>

            <SecurityBar label="Key Entropy" color="#00f2ff" initialValue={shift === 0 ? 72 : Math.min(100, 78 + shift)} />
            <SecurityBar label="Hack Blockrate" color="#44f6a3" initialValue={94} />

            <div className="flex items-center gap-2 mt-1 p-3 rounded-[0.25rem]" style={{ background: 'rgba(68,246,163,0.05)', border: '1px solid rgba(68,246,163,0.15)' }}>
              <Shield size={16} color="#44f6a3" />
              <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                Aucune donnée transmise — chiffrement 100% local
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
