// CRYPTOSYNC Extension — content script
// Ajoute un bouton flottant sur les champs de texte

(function() {
  'use strict';

  const BTN_CLASS = 'cryptosync-fab';
  const PANEL_CLASS = 'cryptosync-panel';

  let activePanel = null;

  function createFab() {
    const fab = document.createElement('div');
    fab.className = BTN_CLASS;
    fab.innerHTML = '🔐';
    fab.title = 'CRYPTOSYNC — Chiffrer/Déchiffrer';
    fab.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel(fab);
    });
    document.body.appendChild(fab);
    return fab;
  }

  function togglePanel(anchor) {
    if (activePanel) {
      activePanel.remove();
      activePanel = null;
      return;
    }

    const panel = document.createElement('div');
    panel.className = PANEL_CLASS;
    panel.innerHTML = `
      <div class="cs-header">
        <span class="cs-title">CRYPTOSYNC</span>
        <button class="cs-close" title="Fermer">✕</button>
      </div>
      <div class="cs-body">
        <select class="cs-select" id="cs-protocol">
          <option value="aes" selected>AES-256-GCM</option>
          <option value="cesar-dynamic">César Dynamique</option>
          <option value="cesar-standard">César Standard</option>
          <option value="vigenere">Vigenère</option>
          <option value="xor">XOR</option>
        </select>
        <input class="cs-input" id="cs-key" type="text" placeholder="Clé secrète..." autocomplete="off">
        <div class="cs-btns">
          <button class="cs-btn encrypt" id="cs-encrypt">Chiffrer</button>
          <button class="cs-btn decrypt" id="cs-decrypt">Déchiffrer</button>
        </div>
        <div class="cs-status" id="cs-status"></div>
      </div>
    `;

    document.body.appendChild(panel);
    activePanel = panel;

    // Position
    const rect = anchor.getBoundingClientRect();
    panel.style.top = (rect.top - panel.offsetHeight - 8) + 'px';
    panel.style.left = Math.min(rect.left, window.innerWidth - 280) + 'px';

    // Load saved key
    try {
      const saved = localStorage.getItem('cryptosync_ext_key');
      if (saved) panel.querySelector('#cs-key').value = saved;
    } catch {}

    // Events
    panel.querySelector('.cs-close').addEventListener('click', () => {
      panel.remove();
      activePanel = null;
    });

    panel.querySelector('#cs-key').addEventListener('input', (e) => {
      try { localStorage.setItem('cryptosync_ext_key', e.target.value); } catch {}
    });

    panel.querySelector('#cs-encrypt').addEventListener('click', () => processSelection('encrypt'));
    panel.querySelector('#cs-decrypt').addEventListener('click', () => processSelection('decrypt'));
  }

  async function processSelection(mode) {
    const protocol = activePanel.querySelector('#cs-protocol').value;
    const key = activePanel.querySelector('#cs-key').value.trim();
    const status = activePanel.querySelector('#cs-status');

    if (!key) { status.textContent = '⚠️ Clé requise'; status.style.color = '#ffb4ab'; return; }

    // Get selection from active element or clipboard
    const sel = window.getSelection();
    const text = sel?.toString() || '';

    if (!text) {
      status.textContent = '⚠️ Sélectionnez du texte';
      status.style.color = '#ffb4ab';
      return;
    }

    try {
      let result;
      if (mode === 'encrypt') {
        result = await encryptText(text, protocol, key);
      } else {
        result = await decryptText(text, protocol, key);
      }
      // Replace selection if in input/textarea
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
        const start = el.selectionStart;
        const end = el.selectionEnd;
        el.value = el.value.substring(0, start) + result + el.value.substring(end);
        el.selectionStart = start;
        el.selectionEnd = start + result.length;
      } else {
        // Copy to clipboard as fallback
        await navigator.clipboard.writeText(result);
      }
      status.textContent = mode === 'encrypt' ? '✅ Chiffré !' : '✅ Déchiffré !';
      status.style.color = '#44f6a3';
      setTimeout(() => { status.textContent = ''; }, 2000);
    } catch (err) {
      status.textContent = '❌ ' + (err.message || 'Erreur');
      status.style.color = '#ffb4ab';
    }
  }

  // Init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createFab);
  } else {
    createFab();
  }
})();
