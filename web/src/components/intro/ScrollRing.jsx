import { ArrowDown } from 'lucide-react';

/* The circular "scroll to continue" control of the opening, matching the
   reference's thin peach ring, pulsing outer halo and drifting arrow. */
export function ScrollRing({ label, onClick, style, className = '' }) {
  return (
    <button type="button" className={`intro-indicator ${className}`} style={style} onClick={onClick}>
      <span className="intro-indicator-ring">
        <ArrowDown className="intro-indicator-arrow size-4" aria-hidden="true" />
      </span>
      {label && <span className="intro-indicator-label">{label}</span>}
    </button>
  );
}
