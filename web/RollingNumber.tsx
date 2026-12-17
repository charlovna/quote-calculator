import { useState, type CSSProperties } from 'react';

type Props = { text: string };

// Digits are keyed from the right, so the centavos stay the centavos when the amount gets longer.
export function RollingNumber({ text }: Props) {
  const [initialText] = useState(text);
  const digitClass = text === initialText ? 'digit' : 'digit rolls-in';

  return (
    <span className="rolling-number">
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {[...text].map((character, index) => {
          const place = text.length - index;
          return /\d/.test(character) ? (
            <span
              key={place}
              className={digitClass}
              style={{ '--digit': character } as CSSProperties}
            />
          ) : (
            <span key={`symbol-${place}`}>{character}</span>
          );
        })}
      </span>
    </span>
  );
}
