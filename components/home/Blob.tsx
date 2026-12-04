/** Flat organic blob shapes (our own, generated deterministically from a seed). */

export function blobPath(seed: number, points = 7, wobble = 0.28) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const r = 80 * (1 - wobble / 2 + rnd() * wobble);
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
  });
  // Closed Catmull-Rom → cubic Bézier
  const p = (i: number) => pts[(i + points) % points];
  let d = `M${p(0)[0].toFixed(1)},${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < points; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

export function Blob({ seed, className = "", points, wobble }: { seed: number; className?: string; points?: number; wobble?: number }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`pointer-events-none ${className}`} preserveAspectRatio="none">
      <path d={blobPath(seed, points, wobble)} fill="currentColor" />
    </svg>
  );
}
