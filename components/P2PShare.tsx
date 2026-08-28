'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Users, Copy, ClipboardPaste, CheckCircle, XCircle, Send, ArrowRight } from 'lucide-react';
import { createPeerConnection, createOffer, createAnswer, acceptAnswer, signalFromString, P2PSignal } from '@/lib/p2p';
import { useToast } from '@/components/Toast';

type Step = 'choose' | 'host-wait' | 'host-ready' | 'connected-host' | 'join-paste' | 'join-ready' | 'connected-join';

export default function P2PShare() {
  const [step, setStep] = useState<Step>('choose');
  const [signal, setSignal] = useState<P2PSignal | null>(null);
  const [remoteSignal, setRemoteSignal] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<RTCDataChannel | null>(null);
  const { showToast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const cleanup = useCallback(() => {
    channelRef.current?.close();
    pcRef.current?.close();
    channelRef.current = null;
    pcRef.current = null;
    setStep('choose');
    setSignal(null);
    setMessages([]);
  }, []);

  function handleMessage(data: string) {
    setMessages(prev => [...prev, data]);
  }

  async function startHost() {
    const pc = createPeerConnection();
    pcRef.current = pc;
    const offer = await createOffer(pc);
    setSignal(offer);
    setStep('host-wait');

    pc.ondatachannel = (e) => {
      const ch = e.channel;
      channelRef.current = ch;
      ch.onmessage = (ev) => handleMessage(ev.data);
      ch.onopen = () => setStep('connected-host');
      ch.onclose = () => { showToast('Connexion fermée', 'info'); cleanup(); };
    };
  }

  async function submitAnswer() {
    if (!signal || !remoteSignal.trim()) return;
    try {
      const answer = signalFromString(remoteSignal.trim());
      if (answer.type !== 'answer') { showToast('Attendu: réponse (answer)', 'error'); return; }
      const pc = pcRef.current;
      if (!pc) return;
      await acceptAnswer(pc, answer);
      setStep('host-ready');
      showToast('En attente de connexion...', 'info');
    } catch { showToast('Format de signal invalide', 'error'); }
  }

  async function joinAsGuest() {
    if (!remoteSignal.trim()) { showToast('Collez l\'offre de l\'hôte', 'error'); return; }
    try {
      const offer = signalFromString(remoteSignal.trim());
      if (offer.type !== 'offer') { showToast('Attendu: offre (offer)', 'error'); return; }
      const pc = createPeerConnection();
      pcRef.current = pc;
      const answer = await createAnswer(pc, offer);
      setSignal(answer);
      setStep('join-ready');

      pc.ondatachannel = (e) => {
        const ch = e.channel;
        channelRef.current = ch;
        ch.onmessage = (ev) => handleMessage(ev.data);
        ch.onopen = () => setStep('connected-join');
        ch.onclose = () => { showToast('Connexion fermée', 'info'); cleanup(); };
      };
    } catch { showToast('Offre invalide', 'error'); }
  }

  function sendMessage() {
    if (!message.trim() || !channelRef.current) return;
    channelRef.current.send(message.trim());
    setMessages(prev => [...prev, message.trim()]);
    setMessage('');
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  const isReady = step === 'connected-host' || step === 'connected-join';
  const signalStr = signal ? JSON.stringify(signal) : '';

  return (
    <div className="glass-panel rounded-[0.5rem] p-4" style={{ background: 'var(--bg-panel-solid)', border: '1px solid var(--border)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users size={16} style={{ color: 'var(--cyan)' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontFamily: 'Manrope, sans-serif' }}>
            Partage P2P
          </span>
        </div>
        {(step !== 'choose') && (
          <button onClick={cleanup} className="p-1 rounded-sm" style={{ color: 'var(--text-faint)' }} aria-label="Fermer">
            <XCircle size={14} />
          </button>
        )}
      </div>

      {/* ÉTAPE 1 : Choix */}
      {step === 'choose' && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={startHost}
            className="flex flex-col items-center gap-2 p-4 rounded-[0.375rem] transition-all hover:opacity-80"
            style={{ background: 'var(--cyan-bg)', border: '1px solid var(--cyan-border)', color: 'var(--cyan)' }}
          >
            <ArrowRight size={20} />
            <span className="text-xs font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>Créer un salon</span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Génère une offre</span>
          </button>
          <button
            onClick={() => setStep('join-paste')}
            className="flex flex-col items-center gap-2 p-4 rounded-[0.375rem] transition-all hover:opacity-80"
            style={{ background: 'var(--green-bg)', border: '1px solid var(--green-border)', color: 'var(--green)' }}
          >
            <ClipboardPaste size={20} />
            <span className="text-xs font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>Rejoindre</span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Collez une offre</span>
          </button>
        </div>
      )}

      {/* ÉTAPE 2a : Host — Afficher l'offre */}
      {step === 'host-wait' && signalStr && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cyan)', fontFamily: 'Manrope, sans-serif' }}>
            1. Envoyez cette offre à l&apos;autre appareil
          </p>
          <div className="flex justify-center">
            <div className="p-3 rounded-[0.375rem]" style={{ background: 'white' }}>
              <QRCodeSVG value={signalStr} size={140} level="M" />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleCopy(signalStr)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-[0.25rem] text-[11px] font-medium transition-all"
              style={{ background: 'var(--cyan-bg)', border: '1px solid var(--cyan-border)', color: 'var(--cyan)' }}
            >
              {isCopied ? <CheckCircle size={12} /> : <Copy size={12} />}
              {isCopied ? 'Copié !' : 'Copier le signal'}
            </button>
          </div>
          <div className="flex gap-2">
            <input
              value={remoteSignal}
              onChange={(e) => setRemoteSignal(e.target.value)}
              placeholder="Collez la réponse de l'autre appareil..."
              className="flex-1 px-3 py-2 rounded-[0.25rem] text-xs"
              style={{ background: 'var(--bg-input-solid)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Space Grotesk, monospace' }}
            />
            <button
              onClick={submitAnswer}
              disabled={!remoteSignal.trim()}
              className="px-3 py-2 rounded-[0.25rem] text-[11px] font-semibold"
              style={{ background: 'var(--cyan-bg-strong)', color: 'var(--cyan)', opacity: remoteSignal.trim() ? 1 : 0.4 }}
            >
              Valider
            </button>
          </div>
        </div>
      )}

      {/* ÉTAPE 2b : Join — Coller l'offre, afficher la réponse */}
      {step === 'join-paste' && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: 'var(--green)', fontFamily: 'Manrope, sans-serif' }}>
            Collez l&apos;offre de l&apos;hôte
          </p>
          <textarea
            value={remoteSignal}
            onChange={(e) => setRemoteSignal(e.target.value)}
            placeholder="Collez le signal QR ou le texte copié..."
            rows={3}
            className="w-full px-3 py-2 rounded-[0.25rem] text-xs resize-none"
            style={{ background: 'var(--bg-input-solid)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Space Grotesk, monospace' }}
          />
          <button
            onClick={joinAsGuest}
            disabled={!remoteSignal.trim()}
            className="w-full py-2 rounded-[0.25rem] text-xs font-semibold"
            style={{ background: 'var(--green-bg-strong)', color: 'var(--green)', opacity: remoteSignal.trim() ? 1 : 0.4 }}
          >
            Générer la réponse
          </button>
        </div>
      )}

      {step === 'join-ready' && signalStr && (
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: 'var(--green)', fontFamily: 'Manrope, sans-serif' }}>
            2. Envoyez cette réponse à l&apos;hôte
          </p>
          <div className="flex justify-center">
            <div className="p-3 rounded-[0.375rem]" style={{ background: 'white' }}>
              <QRCodeSVG value={signalStr} size={140} level="M" />
            </div>
          </div>
          <button
            onClick={() => handleCopy(signalStr)}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-[0.25rem] text-[11px] font-medium transition-all"
            style={{ background: 'var(--green-bg)', border: '1px solid var(--green-border)', color: 'var(--green)' }}
          >
            <Copy size={12} />
            Copier la réponse
          </button>
        </div>
      )}

      {/* ÉTAPE 3 : Chat P2P */}
      {(isReady || step === 'host-ready') && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-[0.25rem]" style={{ background: 'var(--green-bg)', border: '1px solid var(--green-border)' }}>
            <CheckCircle size={12} style={{ color: 'var(--green)' }} />
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--green)', fontFamily: 'Manrope, sans-serif' }}>
              Connecté — Messages chiffrés en transit
            </span>
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 rounded-[0.25rem]" style={{ background: 'var(--bg)' }}>
            {messages.length === 0 && (
              <p className="text-[10px] text-center py-4" style={{ color: 'var(--text-faint)' }}>
                Aucun message. Envoyez le premier !
              </p>
            )}
            {messages.map((m, i) => (
              <div key={i} className="text-xs px-2.5 py-1.5 rounded-[0.25rem]" style={{ background: 'var(--bg-panel-hover)', color: 'var(--text-secondary)', fontFamily: 'Manrope, sans-serif' }}>
                {m}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex gap-2">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
              placeholder="Tapez un message..."
              className="flex-1 px-3 py-2 rounded-[0.25rem] text-xs"
              style={{ background: 'var(--bg-input-solid)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Manrope, sans-serif' }}
            />
            <button
              onClick={sendMessage}
              disabled={!message.trim()}
              className="px-3 py-2 rounded-[0.25rem] text-[11px] font-semibold"
              style={{ background: 'var(--cyan-bg-strong)', color: 'var(--cyan)', opacity: message.trim() ? 1 : 0.4 }}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
