'use client';

import { useEffect, useState } from 'react';
import { Lock, ClipboardPaste, Key, Eye, EyeOff, SlidersHorizontal, LockOpen, Type, Download, Copy, ShieldCheck, Vault, ChevronDown, ChevronUp } from 'lucide-react';
import SecurityBar from '@/components/SecurityBar';
import { useToast } from '@/components/Toast';
import { calculateShift, decrypt, decryptStandard, decryptHybrid, vigenereDecrypt, xorDecrypt } from '@/lib/cipherEngine';
import { decryptAes } from '@/lib/aesEngine';
import { copyToClipboard } from '@/lib/exportKey';
import { getActiveKey, getActiveLetter, getActiveVaultId, setActiveKey, setActiveLetter, setActiveVaultId, VaultItem } from '@/lib/storage';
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

async function applyDecrypt(ciphertext: string, shift: number, protocol: string, key: string): Promise<string> {
  if (protocol === 'AES-256-GCM') return decryptAes(ciphertext, key);
  if (protocol === 'César Standard') return decryptStandard(ciphertext, shift);
  if (protocol === 'Mode Hybride') return decryptHybrid(ciphertext, shift);
  if (protocol === 'Vigenère') return vigenereDecrypt(ciphertext, key);
  if (protocol === 'XOR') return xorDecrypt(ciphertext, key);
  return decrypt(ciphertext, shift);
}

export default function DecryptPage() {
  const [ciphertext, setCiphertext] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [plaintext, setPlaintext] = useState('');
  const [protocol, setProtocol] = useState(PROTOCOL_OPTIONS[0]);
  const [integrity, setIntegrity] = useState(0);
  const [vaults, setVaults] = useState<VaultItem[]>([]);
  const [activeVaultId, setActiveVaultIdState] = useState<string | null>(null);
  const [showVaults, setShowVaults] = useState(false);
  const { showToast } = useToast();

  // Lecture post-hydratation volontaire : évite un mismatch SSR/localStorage
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const key = getActiveKey() || getActiveLetter();
    if (key) setKeyInput(key);
    setActiveVaultIdState(getActiveVaultId());
    /* eslint-enable react-hooks/set-state-in-effect */
    loadVaults().then(all => setVaults(all)).catch(() => {});
  }, []);

  function handleLoadVault(vault: VaultItem) {
    setKeyInput(vault.key);
    setActiveKey(vault.key);
    setActiveLetter(vault.offsetLetter);
    setActiveVaultId(vault.id);
    setActiveVaultIdState(vault.id);
    setShowVaults(false);
    showToast(`Vault "${vault.name}" chargé`, 'success');
  }

  async function handleDecrypt() {
    if (!ciphertext) { showToast('Aucun texte à déchiffrer', 'error'); return; }
    if (!keyInput) { showToast('Clé manquante — saisissez votre clé', 'error'); return; }
    try {
      const shift = calculateShift(keyInput);
      const result = await applyDecrypt(ciphertext, shift, protocol, keyInput);
      setPlaintext(result);
      setIntegrity(result.length > 0 ? 100 : 0);
      addHistory({ mode: 'decrypt', protocol, inputPreview: ciphertext.slice(0, 80), outputPreview: result.slice(0, 80) });
      showToast(protocol === 'AES-256-GCM' ? 'Déchiffrement AES réussi !' : 'Déchiffrement réussi !', 'success');
    } catch (err) {
      setPlaintext('');
      setIntegrity(0);
      showToast(err instanceof Error ? err.message : 'Échec du déchiffrement', 'error');
    }
  }

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      setCiphertext(text);
      showToast('Collé depuis le presse-papier', 'info');
    } catch {
      showToast('Impossible de lire le presse-papier', 'error');
    }
  }

  async function handleCopy() {
    if (!plaintext) return;
    await copyToClipboard(plaintext);
    showToast('Copié !', 'success');
  }

  async function handleDownload() {
    if (!plaintext) return;
    const blob = new Blob([plaintext], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cryptosync_decrypted.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeVault = vaults.find(v => v.id === activeVaultId);

  return (
    <div className="px-4 md:px-12 lg:px-[48px] py-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8 fade-up fade-up-1">
        <h1
          className="text-3xl md:text-4xl font-bold tracking-tight mb-1"
          style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}
        >
          DECRYPT_DATA
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', fontSize: 14 }}>
          Collez un message chiffré et saisissez la clé partagée pour le déchiffrer localement.
        </p>
      </div>

      <div className="fixed pointer-events-none z-0 top-20 left-4" style={{ width: 300, height: 300, background: 'radial-gradient(circle, var(--cyan-bg) 0%, transparent 70%)' }} />
      <div className="fixed pointer-events-none z-0 bottom-20 right-4" style={{ width: 250, height: 250, background: 'radial-gradient(circle, rgba(68,246,163,0.05) 0%, transparent 70%)' }} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Colonne gauche — 7/12 */}
        <div className="lg:col-span-7 flex flex-col gap-5">

          {/* Cipher Input */}
          <div className="glass-panel rounded-[0.5rem] p-5 fade-up fade-up-2">
            <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Lock size={16} color="#00f2ff" />
                <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  CIPHER_INPUT
                </span>
              </div>
              <button
                onClick={handlePaste}
                className="flex items-center gap-1.5 px-3 py-1 rounded-[0.24rem] text-xs transition-colors hover:bg-[rgba(0,242,255,0.1)]"
                style={{ border: '1px solid var(--cyan-border)', color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}
              >
                <ClipboardPaste size={14} />
                Coller
              </button>
            </div>

            <textarea
              value={ciphertext}
              onChange={e => setCiphertext(e.target.value)}
              placeholder="Collez le texte chiffré ici..."
              rows={7}
              className="w-full bg-transparent outline-none resize-none blink-cursor"
              style={{
                fontFamily: 'monospace',
                fontSize: 13,
                color: '#7dd3fc',
                caretColor: '#00f2ff',
                lineHeight: 1.6,
                letterSpacing: '0.04em',
              }}
            />
          </div>

          {/* Decryption Key + Vault picker */}
          <div className="glass-panel rounded-[0.5rem] p-4 fade-up fade-up-3">
            <div className="flex items-center justify-between mb-2 gap-2">
              <div className="flex items-center gap-2">
                <Key size={16} color="#00f2ff" />
                <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  Decryption Key
                </span>
              </div>
              {vaults.length > 0 && (
                <button
                  onClick={() => setShowVaults(v => !v)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-[0.24rem] text-[10px] transition-colors hover:bg-[rgba(68,246,163,0.1)]"
                  style={{ border: '1px solid rgba(68,246,163,0.25)', color: '#44f6a3', fontFamily: 'Manrope, sans-serif' }}
                >
                  <Vault size={12} />
                  Vaults
                  {showVaults ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
              )}
            </div>

            {/* Vault quick-picker */}
            {showVaults && (
              <div
                className="mb-3 rounded-[0.25rem] overflow-hidden"
                style={{ border: '1px solid rgba(68,246,163,0.15)', background: 'rgba(68,246,163,0.03)' }}
              >
                {vaults.map(vault => (
                  <button
                    key={vault.id}
                    onClick={() => handleLoadVault(vault)}
                    className="w-full flex items-center justify-between px-3 py-2 text-left transition-colors hover:bg-[rgba(68,246,163,0.08)]"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  >
                    <div className="flex items-center gap-2">
                      {vault.id === activeVaultId && (
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#44f6a3', flexShrink: 0 }} />
                      )}
                      <span className="text-xs font-medium" style={{ color: 'var(--text)', fontFamily: 'Space Grotesk, sans-serif' }}>
                        {vault.name}
                      </span>
                    </div>
                    <span className="text-[10px]" style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                      {vault.key.length > 8 ? vault.key.slice(0, 8) + '…' : vault.key}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder="Clé secrète partagée..."
                className="flex-1 bg-transparent outline-none text-sm min-w-0"
                style={{ fontFamily: 'monospace', color: 'var(--text)', caretColor: '#00f2ff', letterSpacing: '0.08em' }}
              />
              <button
                onClick={() => setShowKey(v => !v)}
                aria-label={showKey ? 'Masquer la clé' : 'Afficher la clé'}
                className="p-1.5 rounded-[0.24rem] transition-colors hover:bg-[rgba(255,255,255,0.05)] flex-shrink-0"
              >
                {showKey
                  ? <EyeOff size={18} color="#849495" />
                  : <Eye size={18} color="#849495" />
                }
              </button>
            </div>
            {keyInput && (
              <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                Décalage : <span style={{ color: 'var(--cyan)' }}>{calculateShift(keyInput)}</span>
                {activeVault && (
                  <span style={{ color: '#44f6a3' }}> — vault : {activeVault.name}</span>
                )}
              </p>
            )}
          </div>

          {/* Protocol Strategy */}
          <div className="glass-panel rounded-[0.5rem] p-4 fade-up fade-up-3">
            <div className="flex items-center gap-2 mb-2">
              <SlidersHorizontal size={16} color="#00f2ff" />
              <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                Protocol Strategy
              </span>
            </div>
            <select
              value={protocol}
              onChange={e => setProtocol(e.target.value)}
              className="w-full bg-transparent outline-none text-sm py-1"
              style={{ color: 'var(--text)', fontFamily: 'Manrope, sans-serif', cursor: 'pointer' }}
            >
              {PROTOCOL_OPTIONS.map(opt => (
                <option key={opt} value={opt} style={{ background: 'var(--bg-panel-solid)' }}>{opt}</option>
              ))}
            </select>
            <p className="text-[11px] mt-2" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
              {protocol === 'César Dynamique (Ponctuation)'
                ? 'Pivot sur "." — utiliser si le message a été chiffré avec ce mode.'
                : protocol === 'Mode Hybride'
                ? 'Pivot sur toute ponctuation (. , ! ? ; : - /) — doit correspondre au chiffrement.'
                : protocol === 'AES-256-GCM'
                ? 'AES-256-GCM : collez le message "CS1:..." et saisissez la phrase secrète complète.'
                : 'Décalage fixe, aucun pivot — utiliser si chiffré en mode Standard.'}
            </p>
          </div>

          {/* Bouton DECRYPT */}
          <button
            onClick={handleDecrypt}
            className="btn-shimmer w-full py-4 rounded-[0.24rem] font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] fade-up fade-up-4"
            style={{
              background: '#00f2ff',
              color: '#00363a',
              fontFamily: 'Space Grotesk, sans-serif',
            }}
          >
            <LockOpen size={22} />
            DECRYPT
          </button>

        </div>

        {/* Colonne droite — 5/12 */}
        <div className="lg:col-span-5 flex flex-col gap-5">

          {/* Plaintext result */}
          <div className="glass-panel rounded-[0.5rem] p-5 flex-1 fade-up fade-up-2">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Type size={16} color="#44f6a3" />
                <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  PLAINTEXT
                </span>
              </div>
              <div className="flex gap-1">
                {plaintext && (
                  <>
                    <button onClick={handleDownload} aria-label="Télécharger le texte déchiffré" className="p-1.5 rounded-[0.24rem] hover:bg-[rgba(68,246,163,0.1)] transition-colors">
                      <Download size={16} color="#44f6a3" />
                    </button>
                    <button onClick={handleCopy} aria-label="Copier le texte déchiffré" className="p-1.5 rounded-[0.24rem] hover:bg-[rgba(68,246,163,0.1)] transition-colors">
                      <Copy size={16} color="#44f6a3" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {plaintext ? (
              <p
                className="text-sm leading-relaxed break-words"
                style={{ fontFamily: 'Manrope, sans-serif', color: 'rgba(68,246,163,0.85)', lineHeight: 1.7 }}
              >
                {plaintext}
              </p>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 gap-2">
                <LockOpen size={36} color="#3a494b" />
                <p className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  Le texte déchiffré apparaît ici
                </p>
              </div>
            )}

            {plaintext && (
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                <SecurityBar
                  label="Integrity"
                  color="#44f6a3"
                  initialValue={integrity}
                  animate={false}
                />
              </div>
            )}
          </div>

          {/* Info card */}
          <div
            className="flex items-start gap-3 p-4 rounded-[0.5rem] fade-up fade-up-3"
            style={{ background: 'rgba(68,246,163,0.04)', border: '1px solid rgba(68,246,163,0.12)' }}
          >
            <ShieldCheck size={18} color="var(--green)" className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: 'var(--green)', fontFamily: 'Space Grotesk, sans-serif' }}>
                Déchiffrement 100% Local
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', lineHeight: 1.6 }}>
                Aucune donnée ne quitte votre appareil. L&apos;algorithme s&apos;exécute entièrement dans votre navigateur.
              </p>
            </div>
          </div>

          {/* History */}
          <div className="fade-up fade-up-3 mt-4">
            <HistoryPanel />
          </div>

        </div>
      </div>
    </div>
  );
}
