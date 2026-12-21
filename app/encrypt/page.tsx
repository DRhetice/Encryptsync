'use client';

import { useEffect, useRef, useState } from 'react';
import { KeyRound, PenLine, Lock, ArrowRightFromLine, Copy, Info, SlidersHorizontal, Vault } from 'lucide-react';
import SecurityBar from '@/components/SecurityBar';
import { useToast } from '@/components/Toast';
import { calculateShift, encrypt, encryptStandard, encryptHybrid, vigenereEncrypt, xorEncrypt } from '@/lib/cipherEngine';
import { encryptAes, MIN_PASSPHRASE_LENGTH } from '@/lib/aesEngine';
import { copyToClipboard } from '@/lib/exportKey';
import { getActiveKey, getActiveLetter, getActiveVaultId } from '@/lib/storage';
import { loadVaults } from '@/lib/vaultStore';
import { addHistory } from '@/lib/historyStore';
import HistoryPanel from '@/components/HistoryPanel';

const PROTOCOL_OPTIONS = [
  'César Dynamique (Ponctuation)',
  'César Standard',
  'Mode Hybride',
  'Vigenère',
  'XOR',
  'AES-256-GCM',
];

async function applyEncrypt(plaintext: string, shift: number, protocol: string, key: string): Promise<string> {
  if (protocol === 'AES-256-GCM') return encryptAes(plaintext, key);
  if (protocol === 'César Standard') return encryptStandard(plaintext, shift);
  if (protocol === 'Mode Hybride') return encryptHybrid(plaintext, shift);
  if (protocol === 'Vigenère') return vigenereEncrypt(plaintext, key);
  if (protocol === 'XOR') return xorEncrypt(plaintext, key);
  return encrypt(plaintext, shift);
}

export default function EncryptPage() {
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [protocol, setProtocol] = useState(PROTOCOL_OPTIONS[0]);
  const [activeVaultName, setActiveVaultName] = useState<string | null>(null);
  const { showToast } = useToast();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAes = protocol === 'AES-256-GCM';
  // La clé César (une lettre) n'est jamais utilisable comme phrase secrète AES
  const aesPassphraseTooShort = isAes && keyInput.trim().length < MIN_PASSPHRASE_LENGTH;

  // Lecture post-hydratation volontaire : évite un mismatch SSR/localStorage
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const key = getActiveKey() || getActiveLetter();
    setKeyInput(key);
    /* eslint-enable react-hooks/set-state-in-effect */
    const vid = getActiveVaultId();
    if (vid) {
      loadVaults()
        .then(all => {
          const vault = all.find(v => v.id === vid);
          if (vault) setActiveVaultName(vault.name);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (!plaintext) { if (!cancelled) setCiphertext(''); return; }
      // AES-256-GCM : pas de chiffrement en direct sans phrase secrète de longueur suffisante
      if (aesPassphraseTooShort) { if (!cancelled) setCiphertext(''); return; }
      try {
        const shift = calculateShift(keyInput);
        const output = await applyEncrypt(plaintext, shift, protocol, keyInput);
        if (!cancelled) setCiphertext(output);
      } catch {
        if (!cancelled) setCiphertext('');
      }
    }, 300);
    return () => { cancelled = true; if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [plaintext, keyInput, protocol, aesPassphraseTooShort]);

  async function handleEncryptNow() {
    if (!plaintext) { showToast('Aucun texte à chiffrer', 'error'); return; }
    if (!keyInput.trim()) { showToast('Clé manquante — saisissez votre clé', 'error'); return; }
    if (aesPassphraseTooShort) {
      showToast(`Phrase secrète trop courte — ${MIN_PASSPHRASE_LENGTH} caractères minimum pour AES`, 'error');
      return;
    }
    try {
      const shift = calculateShift(keyInput);
      const output = await applyEncrypt(plaintext, shift, protocol, keyInput);
      setCiphertext(output);
      addHistory({ mode: 'encrypt', protocol, inputPreview: plaintext.slice(0, 80), outputPreview: output.slice(0, 80) });
      showToast(protocol === 'AES-256-GCM' ? 'Chiffrement AES appliqué !' : 'Chiffrement appliqué !', 'success');
    } catch {
      showToast('Échec du chiffrement', 'error');
    }
  }

  async function handleCopy() {
    if (!ciphertext) return;
    await copyToClipboard(ciphertext);
    showToast('Copié !', 'success');
  }

  const entropy = plaintext.length > 0
    ? Math.min(100, 40 + plaintext.length * 1.5 + new Set(plaintext).size)
    : 0;

  const shift = calculateShift(keyInput);

  return (
    <div className="px-4 md:px-12 lg:px-[48px] py-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8 fade-up fade-up-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span
            className="text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest font-medium"
            style={{ background: 'rgba(0,242,255,0.1)', color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}
          >
            Protocol: César Cipher
          </span>
          <span
            className="text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest font-medium"
            style={{ background: 'rgba(68,246,163,0.1)', color: '#44f6a3', fontFamily: 'Manrope, sans-serif' }}
          >
            Live Status: Active
          </span>
          {activeVaultName && (
            <span
              className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest font-medium"
              style={{ background: 'rgba(68,246,163,0.08)', color: '#44f6a3', border: '1px solid rgba(68,246,163,0.25)', fontFamily: 'Manrope, sans-serif' }}
            >
              <Vault size={10} />
              {activeVaultName}
            </span>
          )}
        </div>
        <h1
          className="text-3xl md:text-4xl font-bold tracking-tight mb-1"
          style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}
        >
          CRYPTER_DATA
        </h1>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif', fontSize: 14 }}>
          Chiffrez votre message avec le décalage César. Sélectionnez le même protocole que votre correspondant.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Colonne gauche — 7/12 */}
        <div className="lg:col-span-7 flex flex-col gap-5">

          {/* Clé */}
          <div className="glass-panel rounded-[0.5rem] p-4 fade-up fade-up-1">
            <div className="flex items-center gap-2 mb-2">
              <KeyRound size={16} color="#00f2ff" />
              <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                Clé de chiffrement
              </span>
            </div>
            <input
              type="text"
              value={keyInput}
              onChange={e => setKeyInput(isAes ? e.target.value : e.target.value.toUpperCase())}
              placeholder={isAes ? 'Phrase secrète (8 caractères minimum, sensible à la casse)' : 'Clé partagée (lettre ou mot)'}
              className="w-full bg-transparent outline-none text-sm font-medium"
              style={{
                fontFamily: 'monospace',
                color: 'var(--cyan)',
                caretColor: '#00f2ff',
                letterSpacing: '0.05em',
              }}
              maxLength={isAes ? 128 : 32}
            />
            {isAes ? (
              <p className="text-[11px] mt-1" style={{ color: aesPassphraseTooShort ? '#f5a623' : 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                {aesPassphraseTooShort
                  ? `Phrase secrète trop courte : ${keyInput.trim().length}/${MIN_PASSPHRASE_LENGTH} caractères minimum — la clé César d'une lettre n'est pas acceptée pour AES.`
                  : 'Phrase secrète AES — sensible à la casse ; le destinataire doit saisir exactement la même phrase.'}
              </p>
            ) : keyInput && (
              <p className="text-[11px] mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                Décalage calculé : <span style={{ color: 'var(--cyan)' }}>{shift}</span>
              </p>
            )}
          </div>

          {/* Protocole */}
          <div className="glass-panel rounded-[0.5rem] p-4 fade-up fade-up-1">
            <div className="flex items-center gap-2 mb-2">
              <SlidersHorizontal size={16} color="#00f2ff" />
              <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                Protocol Strategy
              </span>
            </div>
            <select
              value={protocol}
              onChange={e => {
                const next = e.target.value;
                setProtocol(next);
                // La clé César pré-remplie (une lettre) ne doit pas être réutilisée comme phrase AES
                if (next === 'AES-256-GCM' && keyInput.trim().length < MIN_PASSPHRASE_LENGTH) setKeyInput('');
              }}
              className="w-full bg-transparent outline-none text-sm py-1"
              style={{ color: 'var(--text)', fontFamily: 'Manrope, sans-serif', cursor: 'pointer' }}
            >
              {PROTOCOL_OPTIONS.map(opt => (
                <option key={opt} value={opt} style={{ background: 'var(--bg-panel-solid)' }}>{opt}</option>
              ))}
            </select>
          </div>

          {/* INPUT_PLAINTEXT */}
          <div className="glass-panel rounded-[0.5rem] p-5 relative overflow-hidden fade-up fade-up-2">
            <div
              className="absolute top-0 right-0 pointer-events-none"
              style={{
                width: 200, height: 200,
                background: 'radial-gradient(circle, var(--cyan-bg) 0%, transparent 70%)',
              }}
            />
            <div className="flex items-center gap-2 mb-3">
              <PenLine size={16} color="#00f2ff" />
              <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                INPUT_PLAINTEXT
              </span>
            </div>

            <textarea
              value={plaintext}
              onChange={e => setPlaintext(e.target.value)}
              placeholder="Entrez le texte à sécuriser..."
              rows={8}
              className="w-full bg-transparent outline-none resize-none blink-cursor"
              style={{
                fontFamily: 'monospace',
                fontSize: 14,
                color: 'var(--text)',
                caretColor: '#00f2ff',
                lineHeight: 1.6,
              }}
            />

            <div className="flex items-center justify-between mt-2 pt-2 flex-wrap gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                {plaintext.length} caractères
              </span>
              <div
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm"
                style={{ background: 'rgba(68,246,163,0.08)', border: '1px solid rgba(68,246,163,0.2)' }}
              >
                <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: '#44f6a3', fontFamily: 'Manrope, sans-serif' }}>
                  ENTROPY {Math.round(Math.min(entropy, 100))}%
                </span>
              </div>
            </div>
          </div>

          {/* Info */}
          <div
            className="flex items-start gap-3 p-4 rounded-[0.25rem] fade-up fade-up-3"
            style={{ background: 'rgba(0,242,255,0.04)', border: '1px solid rgba(0,242,255,0.15)' }}
          >
            <Info size={18} color="#00f2ff" className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--cyan)', fontFamily: 'Space Grotesk, sans-serif' }}>
                {protocol === 'César Dynamique (Ponctuation)'
                  ? 'Mode actif : Pivot sur "." uniquement'
                  : protocol === 'Mode Hybride'
                  ? 'Mode actif : Pivot sur toute ponctuation (. , ! ? ; : - /)'
                  : protocol === 'AES-256-GCM'
                  ? 'Mode actif : AES-256-GCM (PBKDF2 210 000 itérations) — recommandé'
                  : 'Mode actif : Décalage fixe — aucun pivot'}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                {protocol === 'AES-256-GCM'
                  ? 'La clé peut être une phrase secrète de longueur libre. Casse, chiffres et accents sont chiffrés.'
                  : 'Lettres et chiffres sont chiffrés ; les accents sont translittérés (é → e). Votre correspondant doit utiliser le même protocole.'}
              </p>
            </div>
          </div>
        </div>

        {/* Colonne droite — 5/12 */}
        <div className="lg:col-span-5 flex flex-col gap-5">

          {/* Bouton ENCRYPT */}
          <button
            onClick={handleEncryptNow}
            className="btn-shimmer w-full py-6 rounded-[0.5rem] font-bold text-base flex items-center justify-center gap-3 transition-all active:scale-[0.98] fade-up fade-up-2"
            style={{
              background: 'linear-gradient(135deg, rgba(0,242,255,0.15), rgba(68,246,163,0.1))',
              border: '1px solid var(--cyan-border)',
              color: 'var(--cyan)',
              fontFamily: 'Space Grotesk, sans-serif',
              boxShadow: '0 0 30px var(--cyan-bg)',
            }}
          >
            <Lock size={28} />
            ENCRYPT
          </button>

          {/* ENCRYPTED_RESULT */}
          <div className="glass-panel rounded-[0.5rem] p-5 flex-1 fade-up fade-up-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ArrowRightFromLine size={16} color="#44f6a3" />
                <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                  ENCRYPTED_RESULT
                </span>
              </div>
              {ciphertext && (
                <button
                  onClick={handleCopy}
                  aria-label="Copier le message chiffré"
                  className="p-1.5 rounded-[0.25rem] transition-colors hover:bg-[rgba(68,246,163,0.1)]"
                >
                  <Copy size={16} color="#44f6a3" />
                </button>
              )}
            </div>

            {ciphertext ? (
              <p
                className="text-sm leading-relaxed break-all"
                style={{ fontFamily: 'monospace', color: '#44f6a3', letterSpacing: '0.04em' }}
              >
                {ciphertext}
              </p>
            ) : (
              <div className="flex flex-col gap-2 mt-2">
                {[80, 65, 90, 45].map((w, i) => (
                  <div
                    key={i}
                    className="h-3 rounded-sm placeholder-blink"
                    style={{
                      width: `${w}%`,
                      background: 'rgba(68,246,163,0.1)',
                      animationDelay: `${i * 0.2}s`,
                    }}
                  />
                ))}
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
                  Le résultat apparaît ici...
                </p>
              </div>
            )}
          </div>

          {/* Security bar */}
          <div className="glass-panel rounded-[0.5rem] p-4 fade-up fade-up-4">
            <SecurityBar label="Encryption Strength" color="var(--cyan)" initialValue={85} />
          </div>

          {/* History */}
          <div className="fade-up fade-up-4 mt-4">
            <HistoryPanel />
          </div>

        </div>
      </div>
    </div>
  );
}
