// ------------------------------------------------------------
// Story-Texte – hier kannst du alles frei anpassen.
// Das Codewort selbst kommt aus VITE_CODEWORD (GitHub Secret),
// damit es nicht im öffentlichen Repo steht.
// ------------------------------------------------------------

export const RECIPIENT = (import.meta.env.VITE_RECIPIENT || '').trim();

export const APP_TITLE = 'Arcanum';

export const STORY = {
  title: 'Das Siegel des Arcanum',
  intro:
    'Ein uralter Zauber liegt auf deinem Geschenk. Nur wer die sechs Prüfungen des Arcanum besteht, ' +
    'kann die Zauberformel entschlüsseln. Mit jeder bestandenen Prüfung bricht ein Teil des Siegels ' +
    'und ein Stück der Formel wird sichtbar. Erst wenn das ganze Siegel gebrochen ist, darf das Geschenk geöffnet werden …',
  finalTitle: 'Das Siegel ist gebrochen!',
  finalText: 'Du hast die Zauberformel entschlüsselt. Du darfst dein Geschenk jetzt öffnen! ✨',
};

const RAW_CODEWORD = (import.meta.env.VITE_CODEWORD || 'AB|RA|KA|DA|BR|A').trim();

/** Liefert genau `n` Teile des Codeworts. */
export function codewordParts(n) {
  const split = RAW_CODEWORD.split('|').map((p) => p.trim()).filter(Boolean);
  if (split.length === n) return split;
  // Sonst gleichmäßig aufteilen
  const chars = Array.from(split.join(''));
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = Math.round((i * chars.length) / n);
    const b = Math.round(((i + 1) * chars.length) / n);
    parts.push(chars.slice(a, b).join('') || '✦');
  }
  return parts;
}
