'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  Zap, Lock, Eye, EyeOff, ArrowRight, Code2, BookOpen,
  Copy, RotateCcw, Braces, KeyRound, Layers,
  Sun, Moon, History, Radio, Users, Globe,
} from 'lucide-react';
import {
  encrypt, decrypt, encryptStandard,
  encryptHybrid, stripAccents,
  vigenereEncrypt, xorEncrypt,
} from '@/lib/cipherEngine';
import { copyToClipboard } from '@/lib/exportKey';
import { useToast } from '@/components/Toast';
import { useTheme } from '@/components/ThemeContext';
import InstallButton from '@/components/InstallButton';

// ─── Outils ────────────────────────────────────────────────────────

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

function shiftCharLocal(ch: string, amount: number): string | null {
  const norm = stripAccents(ch.toLowerCase())[0];
  const letterIdx = ALPHABET.indexOf(norm);
  if (letterIdx !== -1) {
    const shifted = ALPHABET[(letterIdx + ((amount % 26) + 26) % 26) % 26];
    return ch !== ch.toLowerCase() && ch === ch.toUpperCase() ? shifted.toUpperCase() : shifted;
  }
  const dIdx = '0123456789'.indexOf(norm);
  if (dIdx !== -1) return String((dIdx + ((amount % 10) + 10) % 10) % 10);
  return null;
}

// ─── Types ─────────────────────────────────────────────────────────

type Audience = 'utilisateur' | 'developpeur';

interface Step {
  char: string;
  shift: number;
  result: string;
  pivotTriggered: boolean;
  index: number;
}

function buildSteps(text: string, initialShift: number, mode: 'dynamic' | 'standard' | 'hybrid'): Step[] {
  const steps: Step[] = [];
  let shift = initialShift;
  let lastPlainIdx = -1;
  const hybridPunct = new Set(['.', ',', '!', '?', ';', ':', '-', '/']);

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const shifted = shiftCharLocal(ch, shift);
    if (shifted !== null) {
      steps.push({ char: ch, shift, result: shifted, pivotTriggered: false, index: i });
      const norm = stripAccents(ch.toLowerCase())[0];
      const idx = ALPHABET.indexOf(norm);
      if (idx !== -1) lastPlainIdx = idx;
    } else if (ch === '.' || (mode === 'hybrid' && hybridPunct.has(ch))) {
      steps.push({ char: ch, shift, result: ch, pivotTriggered: false, index: i });
      if (lastPlainIdx !== -1) {
        shift = (lastPlainIdx + 1) % 26;
      }
    } else {
      steps.push({ char: ch, shift, result: ch, pivotTriggered: false, index: i });
    }
  }
  return steps;
}

// ─── Composants UI réutilisables ───────────────────────────────────

function SectionCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`glass-panel rounded-[0.5rem] p-5 ${className}`}>{children}</div>
  );
}

function SectionTitle({ icon, color, label }: { icon: React.ReactNode; color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span style={{ color }}>{icon}</span>
      <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
        {label}
      </span>
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="text-[9px] px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider"
      style={{ background: `${color}15`, color, border: `1px solid ${color}40`, fontFamily: 'Manrope, sans-serif' }}
    >
      {children}
    </span>
  );
}

function CodeBlock({ children, label }: { children: string; label?: string }) {
  const { showToast } = useToast();
  return (
    <div className="relative group">
      {label && (
        <span className="absolute -top-2.5 left-2 text-[9px] px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider z-10"
          style={{ background: 'var(--bg-panel-solid)', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.08)', fontFamily: 'Manrope, sans-serif' }}>
          {label}
        </span>
      )}
      <pre className="bg-[#0d0f12] border border-[rgba(255,255,255,0.06)] rounded-[0.375rem] p-3 overflow-x-auto text-[12px] leading-relaxed"
        style={{ fontFamily: 'monospace', color: 'var(--green)' }}>
        <code>{children}</code>
      </pre>
      <button
        onClick={async () => { await copyToClipboard(children); showToast('Copié !', 'success'); }}
        className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[rgba(0,242,255,0.1)]"
        aria-label="Copier le code"
      >
        <Copy size={12} color="#849495" />
      </button>
    </div>
  );
}

// ─── Démonstration pas à pas ───────────────────────────────────────

function StepByStepDemo() {
  const [input, setInput] = useState("Bonjour. Comment vas-tu ?");
  const [shift, setShift] = useState(3);
  const [mode, setMode] = useState<'dynamic' | 'standard' | 'hybrid'>('dynamic');
  const [revealedCount, setRevealedCount] = useState(0);

  const steps = useMemo(() => buildSteps(input, shift, mode), [input, shift, mode]);
  const encrypted = useMemo(() => {
    if (mode === 'standard') return encryptStandard(input, shift);
    if (mode === 'hybrid') return encryptHybrid(input, shift);
    return encrypt(input, shift);
  }, [input, shift, mode]);

  const allRevealed = revealedCount >= steps.length;

  const reset = useCallback(() => setRevealedCount(0), []);

  return (
    <SectionCard>
      <SectionTitle icon={<Zap size={18} />} color="#00f2ff" label="Démonstration interactive" />

      <p className="text-sm mb-4" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
        Tapez un texte, choisissez un décalage et un protocole, puis regardez chaque caractère être transformé un par un.
      </p>

      {/* Contrôles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Texte à chiffrer
          </label>
          <input
            type="text"
            value={input}
            onChange={e => { setInput(e.target.value); setRevealedCount(0); }}
            maxLength={64}
            className="w-full py-2 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
            style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'var(--text)', fontFamily: 'monospace', caretColor: '#00f2ff' }}
          />
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Décalage
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range" min={0} max={25} value={shift}
              onChange={e => { setShift(Number(e.target.value)); setRevealedCount(0); }}
              className="flex-1 accent-[#00f2ff]"
            />
            <span className="text-sm font-bold w-6 text-right" style={{ color: 'var(--cyan)', fontFamily: 'Space Grotesk, sans-serif' }}>
              {shift}
            </span>
          </div>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Protocole
          </label>
          <select
            value={mode}
            onChange={e => { setMode(e.target.value as typeof mode); setRevealedCount(0); }}
            className="w-full py-2 px-3 rounded-[0.25rem] bg-[#1d2023] outline-none text-sm"
            style={{ color: 'var(--text)', fontFamily: 'Manrope, sans-serif', cursor: 'pointer' }}
          >
            <option value="dynamic">César Dynamique (pivot sur .)</option>
            <option value="standard">César Standard (fixe)</option>
            <option value="hybrid">Hybride (toute ponctuation)</option>
          </select>
        </div>
      </div>

      {/* Grille de démonstration */}
      {steps.length > 0 && (
        <>
          <div className="flex flex-wrap gap-[6px] mb-4 min-h-[40px]">
            {steps.map((step, i) => {
              const visible = i < revealedCount;
              const isCurrent = i === revealedCount - 1;
              const isPunct = step.char === step.result && shiftCharLocal(step.char, 0) === null;
              const isDot = mode === 'dynamic' && step.char === '.';
              const isHybridPunct = mode === 'hybrid' && step.pivotTriggered;
              const isLetterOrDigit = !isPunct;

              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className="w-9 h-9 rounded-[0.25rem] flex items-center justify-center text-sm font-bold transition-all duration-200"
                    style={{
                      background: !visible
                        ? 'rgba(255,255,255,0.04)'
                        : isDot || (isHybridPunct)
                        ? 'rgba(255,180,171,0.15)'
                        : isPunct
                        ? 'rgba(255,255,255,0.04)'
                        : isLetterOrDigit && visible
                        ? 'var(--cyan-bg-strong)'
                        : 'rgba(255,255,255,0.04)',
                      border: isCurrent
                        ? '2px solid #00f2ff'
                        : visible && isDot
                        ? '1px solid rgba(255,180,171,0.4)'
                        : '1px solid rgba(255,255,255,0.06)',
                      fontFamily: 'monospace',
                      color: !visible
                        ? '#849495'
                        : isDot
                        ? '#ffb4ab'
                        : isPunct
                        ? '#849495'
                        : '#e1e2e7',
                      boxShadow: isCurrent ? '0 0 12px rgba(0,242,255,0.3)' : 'none',
                      transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                    }}
                    title={visible ? `shift=${step.shift} → "${step.result}"` : ''}
                  >
                    {visible ? step.result : step.char === ' ' ? '·' : '?'}
                  </div>
                  {visible && isLetterOrDigit && (
                    <span className="text-[8px]" style={{ color: 'var(--cyan)', fontFamily: 'Space Grotesk, sans-serif' }}>
                      +{step.shift}
                    </span>
                  )}
                  {visible && isDot && (
                    <span className="text-[8px]" style={{ color: '#ffb4ab', fontFamily: 'Space Grotesk, sans-serif' }}>
                      pivot
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Contrôles animation */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setRevealedCount(Math.min(revealedCount + 1, steps.length))}
              disabled={allRevealed}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[0.25rem] text-xs font-medium transition-all"
              style={{
                background: allRevealed ? 'rgba(255,255,255,0.04)' : 'rgba(0,242,255,0.1)',
                border: `1px solid ${allRevealed ? 'var(--border)' : 'var(--cyan-border)'}`,
                color: allRevealed ? '#849495' : '#00f2ff',
                fontFamily: 'Manrope, sans-serif',
              }}
            >
              <Eye size={12} /> {allRevealed ? 'Terminé' : `Révéler le suivant (${revealedCount}/${steps.length})`}
            </button>
            <button
              onClick={() => setRevealedCount(steps.length)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[0.25rem] text-xs font-medium transition-all hover:bg-[rgba(0,242,255,0.1)]"
              style={{ border: '1px solid rgba(0,242,255,0.2)', color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}
            >
              <EyeOff size={12} /> Tout révéler
            </button>
            <button
              onClick={reset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[0.25rem] text-xs font-medium transition-all hover:bg-[rgba(255,255,255,0.05)]"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </>
      )}

      {/* Résultat final */}
      {allRevealed && (
        <div className="mt-4 p-3 rounded-[0.25rem]" style={{ background: 'var(--green-bg)', border: '1px solid rgba(68,246,163,0.15)' }}>
          <span className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--green)', fontFamily: 'Manrope, sans-serif' }}>
            Résultat chiffré
          </span>
          <code className="text-sm" style={{ fontFamily: 'monospace', color: 'var(--green)' }}>{encrypted}</code>
        </div>
      )}
    </SectionCard>
  );
}

// ─── Démonstration du pivot ────────────────────────────────────────

function PivotDemo() {
  const [text, setText] = useState('a.b.c');
  const shift = 1;

  const steps = useMemo(() => buildSteps(text, shift, 'dynamic'), [text, shift]);
  const encrypted = encrypt(text, shift);
  const decrypted = decrypt(encrypted, shift);

  return (
    <SectionCard>
      <SectionTitle icon={<Layers size={18} />} color="#44f6a3" label="Le mécanisme de pivot" />

      <p className="text-sm mb-3" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
        Dans le mode Dynamique, le point <code className="px-1 py-0.5 rounded text-xs" style={{ background: 'rgba(255,180,171,0.1)', color: '#ffb4ab', fontFamily: 'monospace' }}>.</code> change le décalage du message qui suit.
        Le nouveau décalage est calculé sur la <strong>dernière lettre lue avant le point</strong>.
      </p>

      <div className="mb-4">
        <label className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
          Texte d&apos;exemple (modifiable)
        </label>
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          maxLength={32}
          className="w-full py-2 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
          style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'var(--text)', fontFamily: 'monospace', caretColor: '#00f2ff' }}
        />
      </div>

      <div className="overflow-x-auto mb-4">
        <table className="w-full text-xs" style={{ fontFamily: 'Manrope, sans-serif' }}>
          <thead>
            <tr style={{ color: 'var(--text-muted)' }}>
              <th className="text-left py-1 pr-3">Étape</th>
              <th className="text-left py-1 pr-3">Lecture</th>
              <th className="text-left py-1 pr-3">Shift</th>
              <th className="text-left py-1 pr-3">→ Résultat</th>
              <th className="text-left py-1">Note</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((s, i) => {
              const isPunct = s.char === s.result && shiftCharLocal(s.char, 0) === null;
              return (
                <tr key={i} style={{ color: isPunct ? '#ffb4ab' : '#e1e2e7' }}>
                  <td className="py-1 pr-3" style={{ color: 'var(--text-muted)', fontFamily: 'Space Grotesk, sans-serif' }}>#{i + 1}</td>
                  <td className="py-1 pr-3 font-bold" style={{ fontFamily: 'monospace' }}>&quot;{s.char}&quot;</td>
                  <td className="py-1 pr-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    {isPunct
                      ? <span style={{ color: '#ffb4ab' }}>-</span>
                      : <span style={{ color: 'var(--cyan)' }}>+{s.shift}</span>
                    }
                  </td>
                  <td className="py-1 pr-3 font-bold" style={{ fontFamily: 'monospace', color: isPunct ? '#ffb4ab' : '#44f6a3' }}>
                    &quot;{s.result}&quot;
                  </td>
                  <td className="py-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {isPunct && s.char === '.' && 'Pivot !'}
                    {!isPunct && shiftCharLocal(s.char, 0) !== null && `Lettre : '${s.char}' → idx ${ALPHABET.indexOf(stripAccents(s.char.toLowerCase())[0])}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-[0.25rem]" style={{ background: 'var(--cyan-bg)', border: '1px solid rgba(0,242,255,0.15)' }}>
          <span className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}>Plaintext</span>
          <code className="text-sm" style={{ fontFamily: 'monospace', color: 'var(--text)' }}>{text}</code>
        </div>
        <div className="p-3 rounded-[0.25rem]" style={{ background: 'var(--green-bg)', border: '1px solid rgba(68,246,163,0.15)' }}>
          <span className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--green)', fontFamily: 'Manrope, sans-serif' }}>Chiffré</span>
          <code className="text-sm" style={{ fontFamily: 'monospace', color: 'var(--green)' }}>{encrypted}</code>
        </div>
        <div className="p-3 rounded-[0.25rem]" style={{ background: 'rgba(125,211,252,0.06)', border: '1px solid rgba(125,211,252,0.15)' }}>
          <span className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: '#7dd3fc', fontFamily: 'Manrope, sans-serif' }}>Déchiffré</span>
          <code className="text-sm" style={{ fontFamily: 'monospace', color: '#7dd3fc' }}>{decrypted}</code>
        </div>
      </div>
    </SectionCard>
  );
}

// ─── Démonstration AES ─────────────────────────────────────────────

function AesDemo() {
  const [plain, setPlain] = useState('Message secret pour Alice');
  const [password, setPassword] = useState('maPhraseSecrete!');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const doEncrypt = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { encryptAes } = await import('@/lib/aesEngine');
      setToken(await encryptAes(plain, password));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erreur');
    } finally { setLoading(false); }
  }, [plain, password]);

  const doDecrypt = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { decryptAes } = await import('@/lib/aesEngine');
      const result = await decryptAes(token, password);
      setPlain(result);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erreur');
    } finally { setLoading(false); }
  }, [token, password]);

  const parts = token.split(':');
  const isValidFormat = parts.length === 4 && parts[0] === 'CS1';

  return (
    <SectionCard>
      <SectionTitle icon={<Lock size={18} />} color="#00f2ff" label="AES-256-GCM — chiffrement réel" />

      <p className="text-sm mb-4" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
        Le protocole AES utilise la Web Crypto API du navigateur. La clé dérivée de votre phrase secrète via
        <strong> PBKDF2-SHA256</strong> (210 000 itérations) produit une vraie clé 256 bits — impossible à brute-forcer.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Message
          </label>
          <input
            type="text" value={plain} onChange={e => setPlain(e.target.value)} maxLength={128}
            className="w-full py-2 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
            style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'var(--text)', fontFamily: 'monospace', caretColor: '#00f2ff' }}
          />
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-widest font-semibold block mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Phrase secrète
          </label>
          <input
            type="text" value={password} onChange={e => setPassword(e.target.value)} maxLength={64}
            className="w-full py-2 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
            style={{ border: '1px solid rgba(255,255,255,0.12)', color: 'var(--cyan)', fontFamily: 'monospace', caretColor: '#00f2ff' }}
          />
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={doEncrypt} disabled={loading || !plain || !password}
          className="flex-1 py-2.5 rounded-[0.25rem] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
          style={{
            background: 'linear-gradient(135deg, rgba(0,242,255,0.15), rgba(68,246,163,0.1))',
            border: '1px solid rgba(0,242,255,0.3)', color: 'var(--cyan)', fontFamily: 'Space Grotesk, sans-serif',
          }}
        >
          <Lock size={14} /> Chiffrer
        </button>
        <button
          onClick={doDecrypt} disabled={loading || !token || !password}
          className="flex-1 py-2.5 rounded-[0.25rem] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
          style={{
            background: 'linear-gradient(135deg, rgba(68,246,163,0.1), rgba(0,242,255,0.1))',
            border: '1px solid rgba(68,246,163,0.3)', color: 'var(--green)', fontFamily: 'Space Grotesk, sans-serif',
          }}
        >
          <Eye size={14} /> Déchiffrer
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-[0.25rem] mb-3" style={{ background: 'rgba(255,180,171,0.08)', border: '1px solid rgba(255,180,171,0.2)' }}>
          <span className="text-xs" style={{ color: '#ffb4ab', fontFamily: 'Manrope, sans-serif' }}>{error}</span>
        </div>
      )}

      {token && (
        <div className="p-3 rounded-[0.25rem]" style={{ background: 'rgba(0,242,255,0.04)', border: '1px solid rgba(0,242,255,0.12)' }}>
          <span className="text-[10px] uppercase tracking-widest font-semibold block mb-2" style={{ color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}>
            Sortie chiffrée
          </span>
          {isValidFormat && (
            <div className="flex flex-wrap gap-1 mb-2">
              <span className="text-xs px-2 py-0.5 rounded-sm" style={{ background: 'rgba(0,242,255,0.1)', color: 'var(--cyan)', fontFamily: 'Space Grotesk, sans-serif' }}>CS1</span>
              <span className="text-xs px-2 py-0.5 rounded-sm" style={{ background: 'rgba(255,180,171,0.1)', color: '#ffb4ab', fontFamily: 'monospace' }}>salt ({parts[1]?.length} chars)</span>
              <span className="text-xs px-2 py-0.5 rounded-sm" style={{ background: 'rgba(125,211,252,0.1)', color: '#7dd3fc', fontFamily: 'monospace' }}>iv ({parts[2]?.length} chars)</span>
              <span className="text-xs px-2 py-0.5 rounded-sm" style={{ background: 'var(--green-bg)', color: 'var(--green)', fontFamily: 'monospace' }}>data ({parts[3]?.length} chars)</span>
            </div>
          )}
          <code className="text-[11px] break-all leading-relaxed block" style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{token}</code>
        </div>
      )}
    </SectionCard>
  );
}

// ─── Explications César (utilisateur) ──────────────────────────────

function CesarExplanation() {
  return (
    <>
      <SectionCard>
        <SectionTitle icon={<BookOpen size={18} />} color="#44f6a3" label="Comment fonctionne le César ?" />
        <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.7 }}>
          <p>
            Le chiffrement de César est la technique de chiffrement la plus ancienne du monde — utilisée par Jules César il y a 2000 ans.
            <strong> Le principe est simple : décaler chaque lettre de l&apos;alphabet d&apos;un certain nombre de positions.</strong>
          </p>
          <div className="flex items-center gap-2 p-3 rounded-[0.25rem]" style={{ background: 'var(--cyan-bg)', border: '1px solid rgba(0,242,255,0.15)' }}>
            <ArrowRight size={14} color="#00f2ff" />
            <span>Avec un décalage de <strong style={{ color: 'var(--cyan)' }}>3</strong> : A→D, B→E, C→F, … X→A, Y→B, Z→C</span>
          </div>
          <p>
            CRYPTOSYNC <strong>renforce</strong> ce principe de deux façons :
          </p>
          <ol className="list-decimal list-inside space-y-1.5 pl-2">
            <li>Le <strong>décalage change</strong> à chaque point du message (mode Dynamique)</li>
            <li>Le décalage dépend de votre <strong>clé secrète</strong> — il y a 26 lettres = 26 décalages possibles</li>
          </ol>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            ⚠️ Le César est amusant et pédagogique mais pas sécurisé pour des données sensibles — utilisez <strong style={{ color: 'var(--cyan)' }}>AES-256-GCM</strong> pour une vraie protection.
          </p>
        </div>
      </SectionCard>

      <SectionCard>
        <SectionTitle icon={<Zap size={18} />} color="#ffb4ab" label="Le pivot sur le point" />
        <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.7 }}>
          <p>
            Voici ce qui se passe quand vous chiffrez <code className="px-1 py-0.5 rounded text-xs" style={{ background: 'rgba(255,180,171,0.1)', color: '#ffb4ab', fontFamily: 'monospace' }}>ab.cd</code> avec un décalage de 1 :
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-center text-xs" style={{ fontFamily: 'monospace' }}>
            <div className="p-2 rounded" style={{ background: 'var(--cyan-bg)' }}>
              <span style={{ color: 'var(--text-muted)' }}>&apos;a&apos;</span>
              <ArrowRight size={10} className="mx-auto my-0.5" color="#00f2ff" />
              <span style={{ color: 'var(--cyan)' }}>&apos;b&apos;</span>
              <div className="mt-1" style={{ color: 'var(--text-muted)' }}>shift=1</div>
            </div>
            <div className="p-2 rounded" style={{ background: 'var(--cyan-bg)' }}>
              <span style={{ color: 'var(--text-muted)' }}>&apos;b&apos;</span>
              <ArrowRight size={10} className="mx-auto my-0.5" color="#00f2ff" />
              <span style={{ color: 'var(--cyan)' }}>&apos;c&apos;</span>
              <div className="mt-1" style={{ color: 'var(--text-muted)' }}>shift=1</div>
            </div>
            <div className="p-2 rounded" style={{ background: 'rgba(255,180,171,0.1)', border: '1px solid rgba(255,180,171,0.3)' }}>
              <span style={{ color: '#ffb4ab' }}>&apos;.&apos;</span>
              <div className="my-0.5" style={{ color: '#ffb4ab' }}>↓ pivot</div>
              <div className="mt-1" style={{ color: '#ffb4ab' }}>idx=1+1=2</div>
            </div>
            <div className="p-2 rounded" style={{ background: 'rgba(68,246,163,0.08)' }}>
              <span style={{ color: 'var(--text-muted)' }}>&apos;c&apos;</span>
              <ArrowRight size={10} className="mx-auto my-0.5" color="#44f6a3" />
              <span style={{ color: 'var(--green)' }}>&apos;e&apos;</span>
              <div className="mt-1" style={{ color: 'var(--green)' }}>shift=2</div>
            </div>
            <div className="p-2 rounded" style={{ background: 'rgba(68,246,163,0.08)' }}>
              <span style={{ color: 'var(--text-muted)' }}>&apos;d&apos;</span>
              <ArrowRight size={10} className="mx-auto my-0.5" color="#44f6a3" />
              <span style={{ color: 'var(--green)' }}>&apos;f&apos;</span>
              <div className="mt-1" style={{ color: 'var(--green)' }}>shift=2</div>
            </div>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Résultat : <code style={{ color: 'var(--green)' }}>ab.cd</code> → <code style={{ color: 'var(--cyan)' }}>bc.ef</code> — le décalage a changé après le point !
          </p>
        </div>
      </SectionCard>
    </>
  );
}

// ─── Explications développeur ──────────────────────────────────────

function DevExplanation() {
  return (
    <>
      <SectionCard>
        <SectionTitle icon={<Code2 size={18} />} color="#00f2ff" label="Algorithme César Dynamique — implémentation" />
        <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.7 }}>
          <p>
            Chaque caractère est décalé de <code style={{ fontFamily: 'monospace', color: 'var(--green)' }}>shift</code>.
            Quand un <code style={{ fontFamily: 'monospace', color: '#ffb4ab' }}>.</code> est rencontré, le shift est recalculé sur l&apos;index de la <strong>dernière lettre lue</strong> :
          </p>
          <CodeBlock label="pseudo-code">
{`function encrypt(text, shift):
  result = ""
  for char in text:
    if isLetter(char):
      result += shiftLetter(char, shift)
      lastPlainIdx = indexOf(char)    // ← index du plaintext
    else if char == ".":
      result += "."
      if lastPlainIdx != -1:
        shift = (lastPlainIdx + 1) % 26  // ← pivot
    else:
      result += char                   // passthrough
  return result`}
          </CodeBlock>
          <CodeBlock label="TypeScript — lib/cipherEngine.ts">
{`function shiftChar(ch: string, amount: number): string | null {
  const norm = stripAccents(ch.toLowerCase())[0];
  const letterIdx = ALPHABET.indexOf(norm);
  if (letterIdx !== -1) {
    const shifted = ALPHABET[(letterIdx + amount) % 26];
    return ch === ch.toUpperCase() ? shifted.toUpperCase() : shifted;
  }
  const digitIdx = DIGITS.indexOf(norm);
  if (digitIdx !== -1) {
    return String((digitIdx + amount) % 10);
  }
  return null;  // passthrough (espaces, ponctuation...)
}`}
          </CodeBlock>
        </div>
      </SectionCard>

      <SectionCard>
        <SectionTitle icon={<Lock size={18} />} color="#00f2ff" label="AES-256-GCM — dérivation de clé" />
        <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.7 }}>
          <p>
            La clé AES est dérivée de la phrase secrète via <strong>PBKDF2-SHA256</strong> avec un salt aléatoire de 16 bytes.
            Chaque chiffrement produit un token au format :
          </p>
          <CodeBlock label="format">
{`CS1:<salt base64 24 chars>:<iv base64 16 chars>:<ciphertext base64>

Exemple :
CS1:k7Gx2pLm9qR4tY1wN3hJ8fA=:bR5nS2dF4gH6jK8l=:mN3pQ7rT9uV1wX3yZ...`}
          </CodeBlock>
          <CodeBlock label="TypeScript — lib/aesEngine.ts">
{`async function deriveAesKey(passphrase, salt, usage) {
  const subtle = crypto.subtle;
  const material = await subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 210_000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    usage,
  );
}`}
          </CodeBlock>
          <div className="p-3 rounded-[0.25rem]" style={{ background: 'var(--cyan-bg)', border: '1px solid rgba(0,242,255,0.15)' }}>
            <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
              <strong style={{ color: 'var(--cyan)' }}>Pourquoi 210k itérations ?</strong> — C&apos;est la recommandation OWASP 2023 pour PBKDF2-SHA256. Au TOCT (2024), ça prend ~400ms sur un smartphone moyen, suffisamment lent pour rendre le brute-force impraticable, suffisamment rapide pour l&apos;expérience utilisateur.
            </span>
          </div>
        </div>
      </SectionCard>

      <SectionCard>
        <SectionTitle icon={<Braces size={18} />} color="#44f6a3" label="Comparaison des protocoles" />
        <div className="overflow-x-auto">
          <table className="w-full text-xs" style={{ fontFamily: 'Manrope, sans-serif' }}>
            <thead>
              <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <th className="text-left py-2 pr-4">Protocole</th>
                <th className="text-left py-2 pr-4">Force</th>
                <th className="text-left py-2 pr-4">Sortie</th>
                <th className="text-left py-2">Usage</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td className="py-2 pr-4 font-medium" style={{ color: 'var(--text)' }}>César Dynamique</td>
                <td className="py-2 pr-4"><Badge color="#ffb4ab">Faible</Badge></td>
                <td className="py-2 pr-4" style={{ fontFamily: 'monospace', color: 'var(--green)' }}>bc.ef</td>
                <td className="py-2" style={{ color: 'var(--text-muted)' }}>Fun, pédagogique</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td className="py-2 pr-4 font-medium" style={{ color: 'var(--text)' }}>César Standard</td>
                <td className="py-2 pr-4"><Badge color="#ffb4ab">Très faible</Badge></td>
                <td className="py-2 pr-4" style={{ fontFamily: 'monospace', color: 'var(--green)' }}>bcd</td>
                <td className="py-2" style={{ color: 'var(--text-muted)' }}>Jamais pour données sensibles</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td className="py-2 pr-4 font-medium" style={{ color: 'var(--text)' }}>Hybride</td>
                <td className="py-2 pr-4"><Badge color="#ffb4ab">Faible</Badge></td>
                <td className="py-2 pr-4" style={{ fontFamily: 'monospace', color: 'var(--green)' }}>b,c!d</td>
                <td className="py-2" style={{ color: 'var(--text-muted)' }}>Expérimental</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium" style={{ color: 'var(--text)' }}>AES-256-GCM <Badge color="#44f6a3">Recommandé</Badge></td>
                <td className="py-2 pr-4"><Badge color="#44f6a3">Fort</Badge></td>
                <td className="py-2 pr-4" style={{ fontFamily: 'monospace', color: 'var(--green)' }}>CS1:... </td>
                <td className="py-2" style={{ color: 'var(--text-muted)' }}>Données sensibles</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard>
        <SectionTitle icon={<KeyRound size={18} />} color="#7dd3fc" label="Flux de dérivation de clé" />
        <div className="flex flex-col sm:flex-row items-center gap-3 text-xs" style={{ fontFamily: 'Manrope, sans-serif' }}>
          <div className="p-2 rounded text-center" style={{ background: 'var(--cyan-bg)', border: '1px solid rgba(0,242,255,0.2)', color: 'var(--cyan)' }}>
            Phrase secrète<br />
            <span style={{ fontFamily: 'monospace', color: 'var(--text)' }}>&quot;maPhrase&quot;</span>
          </div>
          <ArrowRight size={14} color="#849495" />
          <div className="p-2 rounded text-center" style={{ background: 'rgba(255,180,171,0.08)', border: '1px solid rgba(255,180,171,0.2)', color: '#ffb4ab' }}>
            PBKDF2-SHA256<br />
            <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>210k itérations + salt</span>
          </div>
          <ArrowRight size={14} color="#849495" />
          <div className="p-2 rounded text-center" style={{ background: 'rgba(68,246,163,0.08)', border: '1px solid rgba(68,246,163,0.2)', color: 'var(--green)' }}>
            CryptoKey 256 bits<br />
            <span style={{ fontFamily: 'monospace', color: 'var(--text)' }}>0x9f3a...7b2e</span>
          </div>
          <ArrowRight size={14} color="#849495" />
          <div className="p-2 rounded text-center" style={{ background: 'rgba(125,211,252,0.08)', border: '1px solid rgba(125,211,252,0.2)', color: '#7dd3fc' }}>
            AES-GCM encrypt<br />
            <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>IV aléatoire</span>
          </div>
        </div>
      </SectionCard>
    </>
  );
}

// ─── Sélecteur d'audience réutilisable ─────────────────────────────

function AudienceSwitch({ value, onChange }: { value: Audience; onChange: (a: Audience) => void }) {
  return (
    <div className="flex gap-1 p-0.5 rounded-[0.375rem]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
      {(['utilisateur', 'developpeur'] as const).map(a => (
        <button
          key={a}
          onClick={() => onChange(a)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-[0.25rem] text-xs font-semibold transition-all"
          style={{
            background: value === a ? 'var(--cyan-bg-strong)' : 'transparent',
            color: value === a ? '#00f2ff' : '#849495',
            fontFamily: 'Manrope, sans-serif',
          }}
        >
          {a === 'utilisateur' ? <BookOpen size={14} /> : <Code2 size={14} />}
          {a === 'utilisateur' ? 'Utilisateur' : 'Développeur'}
        </button>
      ))}
    </div>
  );
}

// ─── Thème clair/sombre ────────────────────────────────────────────

function ThemeDemo() {
  const { theme, toggleTheme } = useTheme();
  return (
    <SectionCard>
      <SectionTitle icon={<Sun size={18} />} color="var(--cyan)" label="Thème clair / sombre" />
      <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.6 }}>
        L&apos;application s&apos;adapte à votre préférence. Le thème est sauvegardé dans localStorage et restauré à chaque visite.
      </p>
      <button
        onClick={toggleTheme}
        className="flex items-center gap-2 px-4 py-2.5 rounded-[0.375rem] text-xs font-semibold transition-all hover:opacity-80"
        style={{ background: 'var(--cyan-bg)', border: '1px solid var(--cyan-border)', color: 'var(--cyan)' }}
      >
        {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        Passer en thème {theme === 'dark' ? 'clair' : 'sombre'}
      </button>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {(['--bg', '--bg-panel-solid', '--text', '--cyan'] as const).map(v => (
          <div key={v} className="p-2 rounded-[0.25rem]" style={{ background: `var(${v})`, border: '1px solid var(--border)' }}>
            <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>{v}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

// ─── Multi-algorithmes ─────────────────────────────────────────────

function AlgorithmsDemo() {
  const [text, setText] = useState('Hello World !');
  const [vKey, setVKey] = useState('SECRET');
  const [xorKey, setXorKey] = useState('ma-cle');
  const [algo, setAlgo] = useState<'vigenere' | 'xor'>('vigenere');

  const results = useMemo(() => ({
    vigenere: vigenereEncrypt(text, vKey),
    xor: xorEncrypt(text, xorKey),
  }), [text, vKey, xorKey]);

  return (
    <SectionCard>
      <SectionTitle icon={<Radio size={18} />} color="var(--green)" label="Multi-algorithmes" />
      <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.6 }}>
        En plus du César, CRYPTOSYNC supporte <strong>Vigenère</strong> (clé mot, décalage par lettre) et <strong>XOR</strong> (sortie hexadécimale).
      </p>
      <div className="flex gap-2 mb-4">
        {(['vigenere', 'xor'] as const).map(a => (
          <button
            key={a}
            onClick={() => setAlgo(a)}
            className="flex-1 px-3 py-2 rounded-[0.25rem] text-[11px] font-semibold uppercase transition-all"
            style={{
              background: algo === a ? 'var(--cyan-bg-strong)' : 'transparent',
              color: algo === a ? 'var(--cyan)' : 'var(--text-muted)',
              border: `1px solid ${algo === a ? 'var(--cyan-border)' : 'var(--border)'}`,
            }}
          >
            {a === 'vigenere' ? 'Vigenère' : 'XOR'}
          </button>
        ))}
      </div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full px-3 py-2 rounded-[0.25rem] text-xs mb-2"
        style={{ background: 'var(--bg-input-solid)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Manrope, sans-serif' }}
        placeholder="Texte à chiffrer"
      />
      {algo === 'vigenere' ? (
        <input value={vKey} onChange={(e) => setVKey(e.target.value)} className="w-full px-3 py-2 rounded-[0.25rem] text-xs mb-3" style={{ background: 'var(--bg-input-solid)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Space Grotesk, monospace' }} placeholder="Clé mot (ex: SECRET)" />
      ) : (
        <input value={xorKey} onChange={(e) => setXorKey(e.target.value)} className="w-full px-3 py-2 rounded-[0.25rem] text-xs mb-3" style={{ background: 'var(--bg-input-solid)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Space Grotesk, monospace' }} placeholder="Clé XOR" />
      )}
      <div className="p-3 rounded-[0.25rem]" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
        <p className="text-[10px] uppercase tracking-wider font-semibold mb-1" style={{ color: 'var(--text-faint)', fontFamily: 'Manrope, sans-serif' }}>
          Résultat {algo === 'vigenere' ? 'Vigenère' : 'XOR'}
        </p>
        <p className="text-xs font-mono break-all" style={{ color: 'var(--green)' }}>
          {algo === 'vigenere' ? results.vigenere : results.xor}
        </p>
      </div>
    </SectionCard>
  );
}

// ─── Historique ────────────────────────────────────────────────────

function HistoryDemo() {
  return (
    <SectionCard>
      <SectionTitle icon={<History size={18} />} color="var(--cyan)" label="Historique des messages" />
      <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.6 }}>
        Chaque chiffrement/déchiffrement est enregistré dans <code className="px-1 py-0.5 rounded text-[10px]" style={{ background: 'var(--bg)', color: 'var(--cyan)', fontFamily: 'Space Grotesk, monospace' }}>sessionStorage</code>. L&apos;historique est automatiquement vidé à la fermeture de l&apos;onglet — aucune donnée n&apos;est conservée.
      </p>
      <div className="p-3 rounded-[0.25rem]" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-2">
          <History size={12} style={{ color: 'var(--cyan)' }} />
          <span className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-faint)', fontFamily: 'Manrope, sans-serif' }}>
            Exemple de panneau
          </span>
        </div>
        <div className="space-y-1.5">
          {[
            { mode: 'Chiffré' as const, proto: 'César Dynamique', text: "Bonjour le monde → ..." },
            { mode: 'Déchiffré' as const, proto: 'AES-256-GCM', text: "CS1:salt:iv:ct → ..." },
          ].map((e, i) => (
            <div key={i} className="flex items-center gap-2 px-2 py-1.5 rounded-[0.25rem]" style={{ background: 'var(--bg-panel-solid)' }}>
              <span className="text-[9px] font-bold uppercase" style={{ color: e.mode === 'Chiffré' ? 'var(--cyan)' : 'var(--green)' }}>
                {e.mode}
              </span>
              <span className="text-[9px] px-1 py-0.5 rounded" style={{ background: 'var(--bg-panel-hover)', color: 'var(--text-muted)', fontFamily: 'Space Grotesk, monospace' }}>
                {e.proto}
              </span>
              <span className="text-[9px] truncate ml-auto" style={{ color: 'var(--text-faint)' }}>{e.text}</span>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}

// ─── Partage P2P ───────────────────────────────────────────────────

function P2PDemo() {
  return (
    <SectionCard>
      <SectionTitle icon={<Users size={18} />} color="var(--green)" label="Partage P2P (WebRTC)" />
      <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.6 }}>
        Échangez des messages chiffrés directement entre appareils via WebRTC Data Channel. Aucun serveur — le signal passe par QR code ou copier-coller.
      </p>
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        {[
          { label: 'Hôte', desc: 'Crée une offre SDP', icon: <KeyRound size={14} /> },
          { label: 'QR / Copie', desc: 'Signal affiché', icon: <Copy size={14} /> },
          { label: 'Guest', desc: 'Répond & connecte', icon: <Globe size={14} /> },
        ].map((s, i) => (
          <div key={i} className="p-2.5 rounded-[0.25rem]" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
            <div className="flex justify-center mb-1" style={{ color: 'var(--green)' }}>{s.icon}</div>
            <p className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>{s.label}</p>
            <p className="text-[9px]" style={{ color: 'var(--text-faint)' }}>{s.desc}</p>
          </div>
        ))}
      </div>
      <a href="/share" className="block text-center px-4 py-2 rounded-[0.25rem] text-xs font-semibold transition-all hover:opacity-80" style={{ background: 'var(--green-bg)', border: '1px solid var(--green-border)', color: 'var(--green)' }}>
        Essayer le partage P2P →
      </a>
    </SectionCard>
  );
}

// ─── Page principale ───────────────────────────────────────────────

export default function DemoPage() {
  const [audience, setAudience] = useState<Audience>('utilisateur');

  return (
    <div className="px-4 md:px-12 lg:px-[48px] py-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8 fade-up fade-up-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <Badge color="#00f2ff">Interactive</Badge>
          <Badge color="#44f6a3">Pédagogique</Badge>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-1"
          style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}>
          Comment ça marche ?
        </h1>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif', fontSize: 14 }}>
          Découvrez le fonctionnement interne de CRYPTOSYNC — du chiffrement César au AES-256-GCM.
        </p>
        <div className="mt-3">
          <InstallButton />
        </div>
      </div>

      {/* Sélecteur d'audience */}
      <div className="mb-6 fade-up fade-up-2">
        <AudienceSwitch value={audience} onChange={setAudience} />
      </div>

      {/* Contenu selon l'audience */}
      <div className="space-y-6">
        {audience === 'utilisateur' ? (
          <>
            <CesarExplanation />
            <PivotDemo />
            <StepByStepDemo />
            <ThemeDemo />
            <AlgorithmsDemo />
            <HistoryDemo />
            <P2PDemo />
          </>
        ) : (
          <>
            <DevExplanation />
            <StepByStepDemo />
            <PivotDemo />
            <AesDemo />
            <ThemeDemo />
            <AlgorithmsDemo />
            <HistoryDemo />
            <P2PDemo />
          </>
        )}
      </div>
    </div>
  );
}
