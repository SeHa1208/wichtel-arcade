/** Buchstaben-Kacheln; `reveal` lässt sie nacheinander aufklappen */
export default function LetterTiles({ text, reveal = false, size = 'md', delay = 0 }) {
  return (
    <span className={`tiles tiles-${size}`}>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className={'tile' + (reveal ? ' flip' : '')}
          style={reveal ? { animationDelay: `${delay + i * 0.18}s` } : undefined}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

export function LockedTiles({ length, size = 'md' }) {
  return (
    <span className={`tiles tiles-${size}`}>
      {Array.from({ length }, (_, i) => (
        <span key={i} className="tile locked">✦</span>
      ))}
    </span>
  );
}
