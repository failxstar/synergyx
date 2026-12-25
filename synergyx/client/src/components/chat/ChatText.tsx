import React from 'react';
import { Link } from 'react-router';

const MARKS =
  /(\*\*[^*\n]+\*\*|\/(?:contact|work|services|tools|process|about|faq)(?:\?mode=wizard)?\b)/g;

/** Bold and site links only, built as React nodes so reply text is never parsed as HTML. */
export const ChatText: React.FC<{ text: string; onNavigate?: () => void }> = ({
  text,
  onNavigate,
}) => (
  <>
    {text
      .replace(/^\s*[*-] /gm, '• ')
      .split(MARKS)
      .map((part, i) => {
        if (i % 2 === 0) return part;
        if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
        return (
          <Link key={i} to={part} onClick={onNavigate} className="font-semibold underline">
            {part}
          </Link>
        );
      })}
  </>
);
