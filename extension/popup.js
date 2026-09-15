// CRYPTOSYNC Extension — popup logic

let currentMode = 'encrypt';

const protocolEl = document.getElementById('protocol');
const keyEl = document.getElementById('key');
const inputEl = document.getElementById('input');
const outputEl = document.getElementById('output');
const outputSection = document.getElementById('output-section');
const errorEl = document.getElementById('error');
const actionBtn = document.getElementById('action-btn');
const copyBtn = document.getElementById('copy-btn');
const tabs = document.querySelectorAll('.tab');

// Tab switching
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentMode = tab.dataset.tab;
    updateUI();
  });
});

function updateUI() {
  actionBtn.textContent = currentMode === 'encrypt' ? 'Chiffrer' : 'Déchiffrer';
  actionBtn.className = currentMode === 'encrypt' ? 'btn primary' : 'btn primary decrypt';
  outputSection.classList.add('hidden');
  errorEl.classList.add('hidden');
}

// Load saved key
try {
  const savedKey = localStorage.getItem('cryptosync_ext_key');
  if (savedKey) keyEl.value = savedKey;
} catch {}

// Save key on change
keyEl.addEventListener('input', () => {
  try { localStorage.setItem('cryptosync_ext_key', keyEl.value); } catch {}
});

// Action
actionBtn.addEventListener('click', async () => {
  const text = inputEl.value.trim();
  const key = keyEl.value.trim();
  const protocol = protocolEl.value;

  errorEl.classList.add('hidden');
  outputSection.classList.add('hidden');

  if (!text) { showError('Veuillez saisir un texte.'); return; }
  if (!key) { showError('Veuillez saisir une clé.'); return; }

  try {
    let result;
    if (currentMode === 'encrypt') {
      result = await encryptText(text, protocol, key);
    } else {
      result = await decryptText(text, protocol, key);
    }
    outputEl.value = result;
    outputSection.classList.remove('hidden');
  } catch (err) {
    showError(err.message || 'Erreur de chiffrement/déchiffrement.');
  }
});

// Copy
copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(outputEl.value);
  copyBtn.classList.add('copied');
  copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
  setTimeout(() => {
    copyBtn.classList.remove('copied');
    copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  }, 1500);
});

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
}

// Keyboard shortcut: Enter to act
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    e.preventDefault();
    actionBtn.click();
  }
});
