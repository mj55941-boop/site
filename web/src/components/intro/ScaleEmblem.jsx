/* A thin scalloped "scale" ring with a progress arc — the opening's emblem.
   Geometry is generated here, so the ring stays crisp at any size. */

const SCALLOPS = 36;

function scallopPath(cx, cy, radius, count, bulge) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  const chord = Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]);
  const r = (chord / 2) * bulge;
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i <= count; i += 1) {
    const p = points[i % count];
    d += ` A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  }
  return `${d} Z`;
}

const OUTER = scallopPath(100, 100, 86, SCALLOPS, 1.12);
const INNER = scallopPath(100, 100, 66, SCALLOPS, 1.1);
const ARC = 2 * Math.PI * 50;

export function ScaleEmblem({ progress = 0, className = '', children }) {
  return (
    <div className={className} style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
      <svg viewBox="0 0 200 200" className="size-full" fill="none" aria-hidden="true">
        <path d={OUTER} stroke="currentColor" strokeWidth="0.9" opacity="0.8" />
        <path d={INNER} stroke="currentColor" strokeWidth="0.6" opacity="0.4" />
        <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="0.6" opacity="0.16" />
        <circle
          cx="100"
          cy="100"
          r="50"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={ARC}
          strokeDashoffset={ARC * (1 - Math.min(1, Math.max(0, progress)))}
          transform="rotate(-90 100 100)"
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  );
}
