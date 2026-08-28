'use client';

import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, PlusCircle, QrCode, Activity, X } from 'lucide-react';
import VaultCard from '@/components/VaultCard';
import SecurityBar from '@/components/SecurityBar';
import InstallButton from '@/components/InstallButton';
import { useToast } from '@/components/Toast';
import { VaultIcon, VAULT_ICON_OPTIONS } from '@/lib/vaultIcons';
import { VaultItem, setActiveLetter, setActiveKey, getActiveVaultId, setActiveVaultId, clearActiveVaultId } from '@/lib/storage';
import { loadVaults, putVault, removeVault } from '@/lib/vaultStore';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export default function VaultPage() {
  const [vaults, setVaults] = useState<VaultItem[]>([]);
  const [selectedVault, setSelectedVault] = useState<VaultItem | null>(null);
  const [activeVaultId, setActiveVaultIdState] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', key: '', offsetLetter: 'A', icon: 'folder_special' });
  const { showToast } = useToast();

  // Chargement post-hydratation depuis IndexedDB (async → pas de setState synchrone)
  useEffect(() => {
    let cancelled = false;
    loadVaults()
      .then(all => {
        if (cancelled) return;
        setVaults(all);
        const savedId = getActiveVaultId();
        setActiveVaultIdState(savedId);
        setSelectedVault(savedId ? all.find(v => v.id === savedId) ?? null : null);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  async function handleSaveVault() {
    if (!form.name || !form.key) { showToast('Nom et clé requis', 'error'); return; }
    const vault: VaultItem = {
      id: generateId(),
      name: form.name,
      key: form.key,
      offsetLetter: form.offsetLetter,
      icon: form.icon,
      createdAt: Date.now(),
    };
    const ok = await putVault(vault);
    if (!ok) { showToast('Sauvegarde impossible (stockage bloqué ?)', 'error'); return; }
    setVaults(await loadVaults());
    setShowModal(false);
    setForm({ name: '', key: '', offsetLetter: 'A', icon: 'folder_special' });
    showToast('Vault sauvegardé !', 'success');
  }

  async function handleDelete(id: string) {
    const ok = await removeVault(id);
    if (!ok) { showToast('Suppression impossible (stockage bloqué ?)', 'error'); return; }
    setVaults(await loadVaults());
    if (selectedVault?.id === id || activeVaultId === id) {
      if (selectedVault?.id === id) setSelectedVault(null);
      clearActiveVaultId();
      setActiveVaultIdState(null);
    }
    showToast('Vault supprimé', 'info');
  }

  function handleAccess(vault: VaultItem) {
    setSelectedVault(vault);
    setActiveLetter(vault.offsetLetter);
    setActiveKey(vault.key);
    setActiveVaultId(vault.id);
    setActiveVaultIdState(vault.id);
    showToast(`Vault "${vault.name}" activé`, 'success');
  }

  const qrData = selectedVault
    ? `CRYPTOSYNC|KEY:${selectedVault.key}|OFFSET:${selectedVault.offsetLetter}`
    : vaults[0]
    ? `CRYPTOSYNC|KEY:${vaults[0].key}|OFFSET:${vaults[0].offsetLetter}`
    : 'CRYPTOSYNC|NO_KEY';

  return (
    <div className="px-4 md:px-12 lg:px-[48px] py-8 max-w-[1400px] mx-auto">
      {/* Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 fade-up fade-up-1">
        <div>
          <h1
            className="text-3xl md:text-4xl font-bold tracking-tight mb-1"
            style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}
          >
            Vault Explorer
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif', fontSize: 14 }}>
            {vaults.length} configuration{vaults.length !== 1 ? 's' : ''} sauvegardée{vaults.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap">
          <InstallButton />
          <button
            onClick={() => setShowModal(true)}
            className="btn-shimmer flex items-center gap-2 px-5 py-3 rounded-[0.5rem] font-semibold text-sm whitespace-nowrap"
            style={{
              background: 'linear-gradient(135deg, #00f2ff, #44f6a3)',
              color: '#00363a',
              fontFamily: 'Space Grotesk, sans-serif',
            }}
          >
            <Plus size={18} />
            AJOUTER UN STYLE
          </button>
        </div>
      </div>

      {/* Bento grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* QR Sync — col 1 */}
        <div className="md:col-span-1 glass-panel rounded-[0.5rem] p-5 flex flex-col items-center gap-4 fade-up fade-up-2">
          <div className="flex items-center gap-2 self-start">
            <QrCode size={18} color="#00f2ff" />
            <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
              Sync via QR
            </span>
          </div>

          <div
            className="p-3 rounded-[0.25rem] hover:scale-105 transition-transform duration-300 cursor-pointer"
            style={{ background: '#ffffff', display: 'inline-block' }}
            title="QR Code de synchronisation"
          >
            <QRCodeSVG
              value={qrData}
              size={140}
              bgColor="#ffffff"
              fgColor="#00363a"
              level="M"
            />
          </div>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm self-start"
            style={{ background: 'rgba(68,246,163,0.1)', border: '1px solid rgba(68,246,163,0.2)' }}
          >
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#44f6a3' }} />
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#44f6a3', fontFamily: 'Manrope, sans-serif' }}>
              SYNC ACTIVE
            </span>
          </div>

          <p className="text-xs text-center" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
            {selectedVault ? `Vault : ${selectedVault.name}` : vaults.length > 0 ? `Vault : ${vaults[0].name}` : 'Aucun vault sélectionné'}
          </p>
        </div>

        {/* Vault cards — col 2+3 */}
        <div className="md:col-span-2 fade-up fade-up-2">
          {vaults.length === 0 ? (
            <button
              onClick={() => setShowModal(true)}
              className="w-full h-full min-h-[200px] rounded-[0.5rem] flex flex-col items-center justify-center gap-3 transition-colors hover:border-[rgba(0,242,255,0.3)]"
              style={{ border: '2px dashed var(--border-strong)' }}
            >
              <PlusCircle size={36} color="#849495" />
              <span className="text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                + Create New Vault
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {vaults.map(vault => (
                <VaultCard
                  key={vault.id}
                  vault={vault}
                  onAccess={handleAccess}
                  onDelete={handleDelete}
                  isActive={vault.id === activeVaultId}
                />
              ))}
              <button
                onClick={() => setShowModal(true)}
                className="rounded-[0.5rem] flex flex-col items-center justify-center gap-2 py-8 transition-colors hover:border-[rgba(0,242,255,0.3)]"
                style={{ border: '2px dashed var(--border)' }}
              >
                <PlusCircle size={28} color="#849495" />
                <span className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  + Create New Vault
                </span>
              </button>
            </div>
          )}
        </div>

        {/* SYSTEM INTEGRITY */}
        <div className="md:col-span-3 glass-panel rounded-[0.5rem] p-5 fade-up fade-up-3">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={18} color="#44f6a3" className="radar-pulse" />
            <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
              SYSTEM INTEGRITY
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SecurityBar label="Encryption Throughput" color="#00f2ff" initialValue={92} />
            <SecurityBar label="Hack Attempt Blockrate" color="#44f6a3" initialValue={99} />
          </div>
        </div>

      </div>

      {/* Modal nouveau vault */}
      {showModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div
            className="glass-panel rounded-[0.5rem] p-5 md:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            style={{ border: '1px solid var(--cyan-border)', boxShadow: '0 0 40px var(--cyan-bg)' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-lg font-bold"
                style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}
              >
                Nouveau Vault
              </h2>
              <button onClick={() => setShowModal(false)} aria-label="Fermer la fenêtre" className="p-1 rounded hover:bg-[rgba(255,255,255,0.05)]">
                <X size={20} color="#849495" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {/* Nom */}
              <div>
                <label className="text-[11px] uppercase tracking-widest font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  Nom du vault
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Alice, Famille, Travail..."
                  className="w-full py-2.5 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
                  style={{ border: '1px solid var(--border-strong)', color: 'var(--text)', fontFamily: 'Manrope, sans-serif', caretColor: '#00f2ff' }}
                />
              </div>

              {/* Clé */}
              <div>
                <label className="text-[11px] uppercase tracking-widest font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  Clé secrète
                </label>
                <input
                  type="text"
                  value={form.key}
                  onChange={e => setForm(f => ({ ...f, key: e.target.value.toUpperCase() }))}
                  placeholder="Ex: A, AMI, SECRET..."
                  className="w-full py-2.5 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
                  style={{ border: '1px solid var(--border-strong)', color: 'var(--cyan)', fontFamily: 'monospace', letterSpacing: '0.08em', caretColor: '#00f2ff' }}
                />
              </div>

              {/* Lettre de décalage */}
              <div>
                <label className="text-[11px] uppercase tracking-widest font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  Lettre de décalage
                </label>
                <select
                  value={form.offsetLetter}
                  onChange={e => setForm(f => ({ ...f, offsetLetter: e.target.value }))}
                  className="w-full py-2.5 px-3 rounded-[0.25rem] bg-transparent outline-none text-sm"
                  style={{ border: '1px solid var(--border-strong)', color: 'var(--text)', fontFamily: 'Manrope, sans-serif', background: 'var(--bg-panel-solid)' }}
                >
                  {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => (
                    <option key={l} value={l} style={{ background: 'var(--bg-panel-solid)' }}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Icône */}
              <div>
                <label className="text-[11px] uppercase tracking-widest font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                  Icône
                </label>
                <div className="flex flex-wrap gap-2">
                  {VAULT_ICON_OPTIONS.map(icon => (
                    <button
                      key={icon}
                      onClick={() => setForm(f => ({ ...f, icon }))}
                      aria-label={`Icône ${icon}`}
                      className="w-9 h-9 rounded-[0.25rem] flex items-center justify-center transition-all"
                      style={{
                        background: form.icon === icon ? 'rgba(0,242,255,0.15)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${form.icon === icon ? 'rgba(0,242,255,0.5)' : 'var(--border)'}`,
                      }}
                    >
                      <VaultIcon name={icon} size={18} color={form.icon === icon ? '#00f2ff' : '#849495'} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Bouton sauvegarder */}
              <button
                onClick={handleSaveVault}
                className="btn-shimmer w-full py-3 rounded-[0.25rem] font-bold text-sm mt-2"
                style={{
                  background: 'linear-gradient(135deg, #00f2ff, #44f6a3)',
                  color: '#00363a',
                  fontFamily: 'Space Grotesk, sans-serif',
                }}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
