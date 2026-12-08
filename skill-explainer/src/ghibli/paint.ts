/** Utilidades de "acuarela" deterministas (semilla fija): polígonos deformados por desplazamiento de punto medio. */
export type Pt = [number, number];

export const rng = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const gauss = (r: () => number) => (r() + r() + r() - 1.5) / 1.5;

/** Cada ronda inserta en cada arista un punto medio desplazado sobre la normal. */
export const deform = (
  pts: Pt[],
  depth: number,
  amp: number,
  r: () => number,
): Pt[] => {
  let p = pts;
  let a = amp;
  for (let d = 0; d < depth; d++) {
    const out: Pt[] = [];
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i];
      const [x1, y1] = p[(i + 1) % p.length];
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      const k = a * Math.min(1, len / 80) * gauss(r);
      out.push(
        [x0, y0],
        [
          (x0 + x1) / 2 + (-(y1 - y0) / len) * k,
          (y0 + y1) / 2 + ((x1 - x0) / len) * k,
        ],
      );
    }
    p = out;
    a *= 0.6;
  }
  return p;
};

export const toPath = (pts: Pt[]) =>
  "M " +
  pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ") +
  " Z";

/** Capas de una aguada: base deformada 3 rondas y cada capa 2 rondas más. */
export const wash = (base: Pt[], { layers = 4, amp = 12, seed = 1 } = {}) => {
  const r = rng(seed);
  const b = deform(base, 3, amp, r);
  return Array.from({ length: layers }, () =>
    toPath(deform(b, 2, amp * 0.7, r)),
  );
};

export const ellipsePts = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n = 18,
): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as Pt;
  });

export const rectPts = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Mezcla de colores hex (t de 0 a 1). */
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = (sh: number) =>
    Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return `rgb(${c(16)}, ${c(8)}, ${c(0)})`;
};

/** Interpola una lista de colores por "hora del día" (0..n-1). */
export const ramp = (cols: string[], t: number) => {
  const i = Math.max(0, Math.min(cols.length - 2, Math.floor(t)));
  return mix(cols[i], cols[i + 1], Math.max(0, Math.min(1, t - i)));
};
