import type { CSSProperties, ReactNode } from "react";

type Props = {
  w: number;
  h: number;
  d: number;
  front: ReactNode;
  frontClass: string;
  sideClass: string;
  edgeClass?: string;
  className?: string;
  style?: CSSProperties;
};

/** A chunky CSS-3D cuboid (our stand-in for the reference's rendered books). No images. */
export function Cuboid({ w, h, d, front, frontClass, sideClass, edgeClass = "bg-paper", className = "", style }: Props) {
  const face = (fw: number, fh: number, transform: string, cls: string, children?: ReactNode) => (
    <div
      className={`face ${cls}`}
      style={{ width: fw, height: fh, left: (w - fw) / 2, top: (h - fh) / 2, transform }}
    >
      {children}
    </div>
  );
  return (
    <div className={`p3d relative ${className}`} style={{ width: w, height: h, ...style }}>
      {face(w, h, `translateZ(${d / 2}px)`, `overflow-hidden rounded-[6px] ${frontClass}`, front)}
      {face(w, h, `rotateY(180deg) translateZ(${d / 2}px)`, `rounded-[6px] ${frontClass}`)}
      {face(d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, sideClass)}
      {face(d, h, `rotateY(90deg) translateZ(${w / 2}px)`, edgeClass)}
      {face(w, d, `rotateX(90deg) translateZ(${h / 2}px)`, edgeClass)}
      {face(w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, edgeClass)}
    </div>
  );
}

/** Front art for a fest pass: big type, a stripe, the ring mark. */
export function PassArt({ title, sub, accent, ink = "text-paper" }: { title: string; sub: string; accent: string; ink?: string }) {
  return (
    <div className={`flex size-full flex-col justify-between p-[8%] ${ink}`}>
      <div className="flex items-start justify-between">
        <span className="mono-sm uppercase">Techithon&apos;27</span>
        <span className={`size-[18%] rounded-full ${accent}`} />
      </div>
      <div>
        <div className={`mb-[6%] h-[0.6em] w-2/3 rounded-full ${accent}`} />
        <p className="font-display text-[2.6em] leading-[0.85] whitespace-pre-line">{title}</p>
        <p className="mono-sm mt-2 uppercase opacity-80">{sub}</p>
      </div>
    </div>
  );
}
