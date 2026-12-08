import React from "react";
import { AbsoluteFill } from "remotion";
import { Pt, ellipsePts, rng, wash, ramp, mix } from "./paint";

// Paletas por hora del día: 0 amanecer, 1 día, 2 atardecer, 3 noche.
const SKY_TOP = ["#8fb3d9", "#6fa8dc", "#6b6fa8", "#0e1a3a"];
const SKY_BOT = ["#ffd6b0", "#d8ecf5", "#ffb27a", "#34406e"];
const FAR = ["#a9bccb", "#93b4a6", "#8e7f9e", "#22304c"];
const MID = ["#73a08a", "#5f9470", "#6a6a80", "#19263c"];
const NEAR = ["#4f7f5e", "#3f7a4e", "#4d5562", "#111a2c"];
const GRASS = ["#86b45e", "#76ae4e", "#958f52", "#1c2c2c"];
const GRASS2 = ["#a6c96d", "#98c85f", "#b5a560", "#24383a"];

export const GROUND_Y = 860;

// ------------------------------------------------------------------ geometría precalculada
const hump = (
  x0: number,
  x1: number,
  base: number,
  h: number,
  seed: number,
): Pt[] => {
  const pts: Pt[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = base - h * Math.pow(Math.sin(Math.PI * t), 0.55);
    pts.push([x0 + (x1 - x0) * t, y]);
  }
  pts.push([x1, base + 40], [x0, base + 40]);
  return pts;
};

type Hill = { layers: string[]; shade: string[]; dots: string[] };
const range = (
  y: number,
  hmin: number,
  hmax: number,
  seed: number,
  x0 = -400,
  x1 = 3200,
  wmin = 380,
  wmax = 640,
): Hill[] => {
  const r = rng(seed);
  const out: Hill[] = [];
  let x = x0;
  while (x < x1) {
    const w = wmin + r() * (wmax - wmin);
    const h = hmin + r() * (hmax - hmin);
    const s0 = seed + out.length * 7;
    const base = hump(x, x + w, y, h, s0);
    // lado derecho en sombra (la luz viene de la izquierda)
    const right = base.filter(([px]) => px >= x + w * 0.45);
    const shadePts: Pt[] = [
      [x + w * 0.45, y - h * 0.98],
      ...right,
      [x + w * 0.5, y + 40],
    ];
    const dots: string[] = [];
    const n = Math.round(w / 26);
    for (let k = 0; k < n; k++) {
      const t = 0.1 + r() * 0.8;
      const top = y - h * Math.pow(Math.sin(Math.PI * t), 0.55);
      const py = top + 20 + r() * (y - top - 20);
      dots.push(
        wash(ellipsePts(x + w * t, py, 14 + r() * 16, 10 + r() * 10, 9), {
          layers: 1,
          amp: 5,
          seed: s0 + 50 + k,
        })[0],
      );
    }
    out.push({
      layers: wash(base, { layers: 4, amp: 10, seed: s0 }),
      shade: wash(shadePts, { layers: 2, amp: 16, seed: s0 + 3 }),
      dots,
    });
    x += w * (0.7 + r() * 0.35);
  }
  return out;
};

const FAR_HILLS = range(640, 160, 300, 11, -400, 3200, 420, 700);
const MID_HILLS = range(730, 230, 420, 23, -300, 3300, 360, 620);
const NEAR_BANK = [
  wash(
    [
      [-500, 800],
      [600, 770],
      [1300, 790],
      [2000, 760],
      [3400, 790],
      [3400, 1200],
      [-500, 1200],
    ],
    { layers: 4, amp: 14, seed: 5 },
  ),
];

const CLOUDS = Array.from({ length: 6 }, (_, c) => {
  const r = rng(100 + c);
  const cx = c * 560 - 200;
  const cy = 120 + r() * 160;
  const puffs = Array.from({ length: 9 }, (_, i) => {
    const px = cx + (i - 4) * (38 + r() * 22);
    const py = cy - Math.sin((i / 8) * Math.PI) * (40 + r() * 60) + r() * 20;
    const rr = 50 + r() * 50 + Math.sin((i / 8) * Math.PI) * 40;
    return wash(ellipsePts(px, py, rr, rr * 0.8, 14), {
      layers: 2,
      amp: 6,
      seed: 200 + c * 20 + i,
    })[0];
  });
  return { puffs, cx, cy, speed: 0.25 + r() * 0.25 };
});

const BLADES = (() => {
  const r = rng(77);
  return Array.from({ length: 520 }, () => ({
    x: -200 + r() * 2600,
    y: GROUND_Y + 30 + r() * 230,
    h: 50 + r() * 90,
    w: 6 + r() * 7,
    c: r() < 0.5 ? 0 : 1,
    p: r() * 6,
  })).sort((a, b) => a.y - b.y);
})();

const PALMS = [
  { x: 380, h: 470, bend: 30, layer: 0.8 },
  { x: 520, h: 400, bend: -20, layer: 0.8 },
  { x: 1500, h: 520, bend: 40, layer: 0.85 },
  { x: 1720, h: 430, bend: -10, layer: 0.85 },
  { x: 2300, h: 480, bend: 20, layer: 0.85 },
];

// ------------------------------------------------------------------ piezas
const Wash: React.FC<{
  d: string[];
  color: string;
  alpha?: number;
  edge?: number;
  blend?: "multiply" | "normal";
}> = ({ d, color, alpha = 0.45, edge = 0.18, blend = "multiply" }) => (
  <g style={{ mixBlendMode: blend }}>
    {d.map((p, i) => (
      <path
        key={i}
        d={p}
        fill={color}
        fillOpacity={alpha}
        stroke={color}
        strokeOpacity={edge}
        strokeWidth={1.6}
      />
    ))}
  </g>
);

export const Palm: React.FC<{
  x: number;
  base: number;
  h: number;
  bend: number;
  frame: number;
  night: number;
}> = ({ x, base, h, bend, frame, night }) => {
  const sway = Math.sin(frame / 38 + x * 0.01) * 2.2;
  const topX = x + bend;
  const topY = base - h;
  const trunk = mix("#d6d0c2", "#2a2f40", night);
  const trunkShade = mix("#a9a395", "#1c2030", night);
  const leaf = mix("#3c7a3a", "#0f1c22", night);
  const leafLit = mix("#7cb85a", "#1c2c2c", night);
  const cy = topY - 46;
  return (
    <g>
      <path
        d={`M ${x - 22} ${base} Q ${x - 30} ${base - 60} ${x - 12} ${base - 120} Q ${x + bend * 0.3 - 8} ${base - h * 0.55}, ${topX - 9} ${topY} L ${topX + 9} ${topY} Q ${x + bend * 0.3 + 10} ${base - h * 0.55}, ${x + 14} ${base - 120} Q ${x + 30} ${base - 60} ${x + 22} ${base} Z`}
        fill={trunk}
      />
      <path
        d={`M ${x + 6} ${base} Q ${x + 24} ${base - 60} ${x + 10} ${base - 120} Q ${x + bend * 0.3 + 6} ${base - h * 0.55}, ${topX + 5} ${topY} L ${topX + 9} ${topY} Q ${x + bend * 0.3 + 10} ${base - h * 0.55}, ${x + 14} ${base - 120} Q ${x + 30} ${base - 60} ${x + 22} ${base} Z`}
        fill={trunkShade}
        opacity={0.7}
      />
      {Array.from({ length: 10 }, (_, i) => (
        <line
          key={i}
          x1={x - 14}
          y1={base - 30 - i * 30}
          x2={x + 14}
          y2={base - 34 - i * 30}
          stroke={trunkShade}
          strokeWidth={2}
          opacity={0.5}
        />
      ))}
      <path
        d={`M ${topX - 12} ${topY + 4} Q ${topX - 14} ${cy + 10} ${topX - 6} ${cy} L ${topX + 6} ${cy} Q ${topX + 14} ${cy + 10} ${topX + 12} ${topY + 4} Z`}
        fill={mix("#6e9a55", "#16241f", night)}
      />
      <g transform={`rotate(${sway} ${topX} ${cy})`}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = -175 + i * 15.5 + Math.sin(frame / 30 + i) * 3;
          const L = 150 + ((i * 37) % 3) * 22;
          const rad = (a * Math.PI) / 180;
          const droop = 70 + (Math.abs(i - 5.5) / 5.5) * 80;
          const ex = topX + Math.cos(rad) * L;
          const ey = cy + Math.sin(rad) * L * 0.55 + droop;
          const qx = topX + Math.cos(rad) * L * 0.55;
          const qy = cy + Math.sin(rad) * L * 0.55 - 30;
          const pts = Array.from({ length: 16 }, (_, k) => {
            const t = (k + 1) / 17;
            const px =
              (1 - t) * (1 - t) * topX + 2 * (1 - t) * t * qx + t * t * ex;
            const py =
              (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * qy + t * t * ey;
            return [px, py, t] as const;
          });
          return (
            <g key={i}>
              {pts.map(([px, py, t], k) => (
                <line
                  key={k}
                  x1={px}
                  y1={py}
                  x2={px + Math.cos(rad) * 6}
                  y2={py + 26 * (1 - t * 0.6)}
                  stroke={k % 2 ? leaf : leafLit}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              ))}
              <path
                d={`M ${topX} ${cy} Q ${qx} ${qy} ${ex} ${ey}`}
                fill="none"
                stroke={leaf}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </g>
    </g>
  );
};

export const Bohio: React.FC<{
  x: number;
  base: number;
  night: number;
  glow: number;
}> = ({ x, base, night, glow }) => {
  const wall = mix("#d8b98a", "#3a3448", night);
  const roof = mix("#b99459", "#2c2a36", night);
  const winGlow = `rgba(255, 210, 120, ${0.25 + 0.75 * glow})`;
  return (
    <g>
      <rect x={x} y={base - 150} width={260} height={150} fill={wall} />
      {Array.from({ length: 9 }, (_, i) => (
        <line
          key={i}
          x1={x + 14 + i * 29}
          y1={base - 150}
          x2={x + 14 + i * 29}
          y2={base}
          stroke={mix("#b89568", "#2a2636", night)}
          strokeWidth={3}
        />
      ))}
      <path
        d={`M ${x - 40} ${base - 140} L ${x + 130} ${base - 260} L ${x + 300} ${base - 140} Z`}
        fill={roof}
      />
      {Array.from({ length: 16 }, (_, i) => (
        <line
          key={i}
          x1={x + 130}
          y1={base - 255}
          x2={x - 30 + i * 20}
          y2={base - 142}
          stroke={mix("#8f6f3c", "#22202c", night)}
          strokeWidth={2}
          opacity={0.7}
        />
      ))}
      <rect
        x={x + 160}
        y={base - 120}
        width={64}
        height={52}
        fill={winGlow}
        stroke={mix("#7a5a35", "#1a1820", night)}
        strokeWidth={5}
      />
      <line
        x1={x + 192}
        y1={base - 120}
        x2={x + 192}
        y2={base - 68}
        stroke={mix("#7a5a35", "#1a1820", night)}
        strokeWidth={4}
      />
      <rect
        x={x + 40}
        y={base - 100}
        width={56}
        height={100}
        fill={mix("#6b4a2a", "#14121a", night)}
      />
      {glow > 0 ? (
        <circle
          cx={x + 192}
          cy={base - 94}
          r={90}
          fill={`rgba(255, 200, 110, ${0.18 * glow})`}
        />
      ) : null}
    </g>
  );
};

/** Paisaje del valle (mogotes, palmas, bohío, hierba). camX desplaza con paralaje. */
export const Valley: React.FC<{
  frame: number;
  tod: number;
  camX?: number;
  house?: boolean;
  glow?: number;
  sun?: boolean;
}> = ({ frame, tod, camX = 0, house = true, glow = 0, sun = true }) => {
  const night = Math.max(0, Math.min(1, tod - 2));
  const dusk = Math.max(0, Math.min(1, (tod - 1.5) / 1.5));
  const wind = (x: number) => 0.5 + 0.5 * Math.sin(frame * 0.09 - x * 0.006);
  const sunY =
    520 - 330 * Math.min(1, tod) + 300 * Math.max(0, Math.min(1, tod - 1.2));
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ramp(SKY_TOP, tod)} />
            <stop offset="1" stopColor={ramp(SKY_BOT, tod)} />
          </linearGradient>
          <radialGradient id="sunGlow">
            <stop offset="0" stopColor="#fff6d8" stopOpacity={0.95} />
            <stop offset="0.25" stopColor="#ffe2a8" stopOpacity={0.6} />
            <stop offset="1" stopColor="#ffd090" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="cloudShade" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0.35"
              stopColor={ramp(
                ["#ffffff", "#ffffff", "#ffd9c0", "#3a4670"],
                tod,
              )}
              stopOpacity={0}
            />
            <stop
              offset="1"
              stopColor={ramp(
                ["#b8c4dc", "#aebfd8", "#b48aa8", "#1c2440"],
                tod,
              )}
              stopOpacity={0.9}
            />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#sky)" />
        {/* estrellas y luna de noche */}
        {night > 0
          ? Array.from({ length: 90 }, (_, i) => {
              const r = rng(500 + i);
              const tw = 0.5 + 0.5 * Math.sin(frame / 9 + i);
              return (
                <circle
                  key={i}
                  cx={r() * 1920}
                  cy={r() * 560}
                  r={1 + r() * 2}
                  fill="#fffbe8"
                  opacity={night * (0.4 + 0.6 * tw)}
                />
              );
            })
          : null}
        {night > 0 ? (
          <g opacity={night}>
            <circle
              cx={1500}
              cy={210}
              r={150}
              fill="url(#sunGlow)"
              opacity={0.5}
            />
            <circle cx={1500} cy={210} r={52} fill="#fff5d6" />
            <circle cx={1522} cy={198} r={46} fill={ramp(SKY_TOP, tod)} />
          </g>
        ) : null}
        {sun && night < 1 ? (
          <g opacity={1 - night}>
            <circle
              cx={1180 - camX * 0.1}
              cy={sunY}
              r={340}
              fill="url(#sunGlow)"
            />
            <circle cx={1180 - camX * 0.1} cy={sunY} r={70} fill="#fff4d6" />
          </g>
        ) : null}
        {/* nubes */}
        {CLOUDS.map((c, i) => {
          const dx =
            ((c.cx + frame * c.speed - camX * 0.2 + 600) % 3000) - 600 - c.cx;
          return (
            <g
              key={i}
              transform={`translate(${dx} 0)`}
              opacity={0.95 - night * 0.5}
            >
              <clipPath id={`cl${i}`}>
                {c.puffs.map((p, j) => (
                  <path key={j} d={p} />
                ))}
              </clipPath>
              {c.puffs.map((p, j) => (
                <path
                  key={j}
                  d={p}
                  fill={ramp(["#fff8f0", "#ffffff", "#ffe8d8", "#4a5680"], tod)}
                />
              ))}
              <rect
                x={c.cx - 500}
                y={c.cy - 200}
                width={1000}
                height={320}
                fill="url(#cloudShade)"
                clipPath={`url(#cl${i})`}
              />
            </g>
          );
        })}
        {/* mogotes lejanos y medios */}
        <g transform={`translate(${-camX * 0.3} 0)`}>
          {FAR_HILLS.map((h, i) => (
            <g key={i}>
              <Wash d={h.layers} color={ramp(FAR, tod)} alpha={0.42} />
              <Wash d={h.shade} color={ramp(FAR, tod)} alpha={0.25} edge={0} />
            </g>
          ))}
        </g>
        <rect
          width={1920}
          height={1080}
          fill={ramp(SKY_BOT, tod)}
          opacity={0.18}
        />
        <g transform={`translate(${-camX * 0.5} 0)`}>
          {MID_HILLS.map((h, i) => (
            <g key={i}>
              <Wash d={h.layers} color={ramp(MID, tod)} alpha={0.52} />
              <Wash d={h.shade} color={ramp(NEAR, tod)} alpha={0.28} edge={0} />
              <Wash
                d={h.dots}
                color={ramp(NEAR, tod)}
                alpha={0.32}
                edge={0.12}
              />
            </g>
          ))}
        </g>
        {/* orilla cercana, palmas y bohío */}
        <g transform={`translate(${-camX * 0.8} 0)`}>
          {NEAR_BANK.map((d, i) => (
            <Wash key={i} d={d} color={ramp(NEAR, tod)} alpha={0.55} />
          ))}
          {house ? (
            <Bohio x={980} base={800} night={dusk} glow={glow} />
          ) : null}
          {PALMS.map((p, i) => (
            <Palm
              key={i}
              x={p.x}
              base={790 + (i % 2) * 10}
              h={p.h}
              bend={p.bend}
              frame={frame}
              night={night}
            />
          ))}
        </g>
        {night < 1 ? (
          <rect
            width={1920}
            height={1080}
            fill={ramp(["#ffd9a8", "#fff2d6", "#ff9e6a", "#000000"], tod)}
            opacity={0.12 * (1 - night)}
            style={{ mixBlendMode: "screen" }}
          />
        ) : null}
        {/* hierba delantera con ráfagas de viento */}
        <g transform={`translate(${-camX * 1.15} 0)`}>
          <rect
            x={-400}
            y={GROUND_Y + 10}
            width={3400}
            height={400}
            fill={ramp(GRASS, tod)}
          />
          {BLADES.map((b, i) => {
            const w = wind(b.x);
            const tip =
              (8 + 30 * w + 4 * Math.sin(frame / 7 + b.p)) * (b.h / 100);
            const col = b.c ? ramp(GRASS2, tod) : ramp(GRASS, tod);
            return (
              <path
                key={i}
                d={`M ${b.x - b.w / 2} ${b.y} Q ${b.x + tip * 0.3} ${b.y - b.h * 0.6} ${b.x + tip} ${b.y - b.h} Q ${b.x + tip * 0.3 + 2} ${b.y - b.h * 0.55} ${b.x + b.w / 2} ${b.y} Z`}
                fill={col}
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Grano de papel + viñeta (va encima de todo). */
export const PaperGrain: React.FC<{ strength?: number }> = ({
  strength = 1,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={1920} height={1080}>
      <defs>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves={2}
            seed={7}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id="vig" cx="50%" cy="50%" r="75%">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#2a1a10" stopOpacity={0.35} />
        </radialGradient>
      </defs>
      <rect
        width={1920}
        height={1080}
        filter="url(#grain)"
        opacity={0.08 * strength}
        style={{ mixBlendMode: "multiply" }}
      />
      <rect width={1920} height={1080} fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);

/** Luciérnagas (semilla fija). */
export const Fireflies: React.FC<{
  frame: number;
  n?: number;
  area?: [number, number, number, number];
  opacity?: number;
}> = ({ frame, n = 26, area = [0, 500, 1920, 1000], opacity = 1 }) => (
  <svg
    width={1920}
    height={1080}
    style={{ position: "absolute", left: 0, top: 0 }}
  >
    <defs>
      <radialGradient id="ff">
        <stop offset="0" stopColor="#f8ffb0" stopOpacity={1} />
        <stop offset="1" stopColor="#c8ff60" stopOpacity={0} />
      </radialGradient>
    </defs>
    {Array.from({ length: n }, (_, i) => {
      const r = rng(900 + i);
      const x =
        area[0] +
        r() * (area[2] - area[0]) +
        40 * Math.sin(frame / (40 + r() * 30) + i);
      const y =
        area[1] +
        r() * (area[3] - area[1]) +
        30 * Math.cos(frame / (50 + r() * 30) + i * 2);
      const b = Math.max(0, Math.sin(frame / (12 + r() * 10) + i * 3));
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={14}
          fill="url(#ff)"
          opacity={opacity * b}
        />
      );
    })}
  </svg>
);
