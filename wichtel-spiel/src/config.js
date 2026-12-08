// ------------------------------------------------------------
// Story-Texte – hier kannst du alles frei anpassen.
// Das Codewort selbst kommt aus VITE_CODEWORD (GitHub Secret),
// damit es nicht im öffentlichen Repo steht.
// ------------------------------------------------------------

export const RECIPIENT = (import.meta.env.VITE_RECIPIENT || '').trim();

export const STORY = {
  title: 'Die Wichtel-Mission',
  intro:
    'Die Wichtel haben dein Geschenk mit einem geheimen Codewort versiegelt. ' +
    'Meistere alle Prüfungen – nach jeder verraten dir die Wichtel ein Stück des Wortes. ' +
    'Erst wenn das ganze Codewort entschlüsselt ist, darf das Geschenk geöffnet werden!',
  finalTitle: 'Mission erfüllt!',
  finalText: 'Du hast das Codewort entschlüsselt. Du darfst dein Geschenk jetzt öffnen! 🎉',
};

const RAW_CODEWORD = (import.meta.env.VITE_CODEWORD || 'SCH|NEE|FLO|CKE').trim();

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
    parts.push(chars.slice(a, b).join('') || '★');
  }
  return parts;
}
