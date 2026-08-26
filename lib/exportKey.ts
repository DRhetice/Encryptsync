export async function shareKey(key: string, styleCode: string): Promise<void> {
  const text = `🔐 CRYPTOSYNC Key\nKey: ${key}\nStyle: ${styleCode}\n\nPartagez ce code avec votre correspondant pour communiquer en sécurité.`;

  if (typeof navigator === 'undefined') return;

  if (navigator.share) {
    await navigator.share({ title: 'CRYPTOSYNC Key', text });
  } else {
    await copyToClipboard(text);
  }
}

export async function copyToClipboard(text: string): Promise<void> {
  if (typeof navigator === 'undefined') return;
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}
