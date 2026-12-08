import React from "react";
import { mix } from "./paint";

export type Spirit = "cubi" | "chispa" | "byte" | "lupa" | "nexo" | "pulso";

const BASE: Record<Spirit, string> = {
  cubi: "#2f9e8a",
  chispa: "#f08a4b",
  byte: "#5b78d6",
  lupa: "#9a6ad0",
  nexo: "#f0bf45",
  pulso: "#e6688a",
};
const LINE = "#4a3428";

const star = (r: number, ri: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : ri;
    return `${i === 0 ? "M" : "L"} ${(rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + " Z";
const hexP = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i;
    return `${i === 0 ? "M" : "L"} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a) * 0.92).toFixed(1)}`;
  }).join(" ") + " Z";

const SHAPE: Record<Spirit, string> = {
  cubi: "M -100 40 L -100 -20 A 100 100 0 0 1 100 -20 L 100 40 A 60 60 0 0 1 40 100 L -40 100 A 60 60 0 0 1 -100 40 Z",
  chispa: star(108, 58),
  byte: "M -50 -95 H 50 A 45 45 0 0 1 95 -50 V 50 A 45 45 0 0 1 50 95 H -50 A 45 45 0 0 1 -95 50 V -50 A 45 45 0 0 1 -50 -95 Z",
  lupa: "M -98 0 A 98 98 0 1 0 98 0 A 98 98 0 1 0 -98 0 Z",
  nexo: hexP(104),
  pulso: "M -98 0 A 98 98 0 1 0 98 0 A 98 98 0 1 0 -98 0 Z",
};
const EYES: Record<Spirit, { sep: number; w: number; h: number; cy: number }> =
  {
    cubi: { sep: 38, w: 32, h: 62, cy: -10 },
    chispa: { sep: 22, w: 18, h: 34, cy: 8 },
    byte: { sep: 32, w: 26, h: 46, cy: 0 },
    lupa: { sep: 30, w: 24, h: 42, cy: 4 },
    nexo: { sep: 30, w: 24, h: 42, cy: 0 },
    pulso: { sep: 34, w: 0, h: 0, cy: 0 },
  };

const Prop: React.FC<{ kind: Spirit }> = ({ kind }) => {
  if (kind === "lupa")
    return (
      <g transform="translate(110 40) rotate(-20)">
        <line
          x1={0}
          y1={30}
          x2={0}
          y2={90}
          stroke={LINE}
          strokeWidth={12}
          strokeLinecap="round"
        />
        <circle
          cx={0}
          cy={0}
          r={38}
          fill="rgba(220,240,255,0.6)"
          stroke={LINE}
          strokeWidth={9}
        />
        <path
          d="M -16 -14 A 22 22 0 0 1 8 -24"
          fill="none"
          stroke="#fff"
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
    );
  if (kind === "pulso")
    return (
      <g transform="translate(-130 40) rotate(-12)">
        <rect
          x={-44}
          y={-30}
          width={88}
          height={60}
          rx={6}
          fill="#fff8ec"
          stroke={LINE}
          strokeWidth={6}
        />
        <polyline
          points="-44,-30 0,6 44,-30"
          fill="none"
          stroke={LINE}
          strokeWidth={6}
        />
        <circle cx={0} cy={10} r={9} fill="#d9534f" />
      </g>
    );
  if (kind === "byte")
    return (
      <g transform="translate(120 70)">
        <rect
          x={-34}
          y={-34}
          width={68}
          height={68}
          rx={10}
          fill="#ffe9a8"
          stroke={LINE}
          strokeWidth={6}
        />
        <text
          x={0}
          y={14}
          textAnchor="middle"
          fontSize={40}
          fontWeight={800}
          fill={LINE}
          fontFamily="monospace"
        >
          {"{}"}
        </text>
      </g>
    );
  if (kind === "nexo")
    return (
      <g transform="translate(-120 70)">
        <circle r={34} fill="#d9d4c4" stroke={LINE} strokeWidth={6} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={-8}
            y={-48}
            width={16}
            height={18}
            fill="#d9d4c4"
            stroke={LINE}
            strokeWidth={5}
            transform={`rotate(${i * 45})`}
          />
        ))}
        <circle r={12} fill="#fff" stroke={LINE} strokeWidth={5} />
      </g>
    );
  if (kind === "chispa")
    return (
      <g transform="translate(110 -90)">
        <path
          d={star(30, 12)}
          fill="#fff3a0"
          stroke={LINE}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      </g>
    );
  return (
    <g transform="translate(10 -118) rotate(10)">
      <path
        d="M 0 20 Q -4 0 0 -10"
        fill="none"
        stroke={LINE}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M 0 -6 Q -34 -30 -40 -6 Q -18 4 0 -6 Z"
        fill="#7cc46a"
        stroke={LINE}
        strokeWidth={5}
      />
      <path
        d="M 0 -6 Q 30 -36 40 -12 Q 18 0 0 -6 Z"
        fill="#8fd27a"
        stroke={LINE}
        strokeWidth={5}
      />
    </g>
  );
};

/** Espíritu CubanBot con sombreado cel (dos tonos + línea cálida), estilo animación tradicional. */
export const SpiritSvg: React.FC<{
  kind: Spirit;
  size: number;
  blink?: number;
  squash?: number;
  look?: number;
  prop?: boolean;
  night?: number;
  style?: React.CSSProperties;
}> = ({
  kind,
  size,
  blink = 0,
  squash = 0,
  look = 0,
  prop = false,
  night = 0,
  style,
}) => {
  const base = mix(BASE[kind], "#2a3358", night * 0.55);
  const shade = mix(BASE[kind], "#1a1030", 0.32 + night * 0.3);
  const id = `cl-${kind}`;
  const e = EYES[kind];
  const eh = Math.max(e.h * 0.1, e.h * (1 - blink));
  return (
    <svg
      width={size}
      height={size}
      viewBox="-150 -150 300 300"
      style={{ overflow: "visible", ...style }}
    >
      <defs>
        <clipPath id={id}>
          <path d={SHAPE[kind]} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={120} rx={78} ry={12} fill="rgba(40,30,20,0.18)" />
      <g
        transform={`translate(0 ${squash * 20}) scale(${1 + squash * 0.08} ${1 - squash * 0.08})`}
      >
        <path
          d={SHAPE[kind]}
          fill={shade}
          stroke={shade}
          strokeWidth={kind === "chispa" || kind === "nexo" ? 22 : 0}
          strokeLinejoin="round"
        />
        <g clipPath={`url(#${id})`}>
          <path
            d={SHAPE[kind]}
            fill={base}
            transform="translate(-14 -12)"
            stroke={base}
            strokeWidth={kind === "chispa" || kind === "nexo" ? 22 : 0}
            strokeLinejoin="round"
          />
          <ellipse
            cx={-42}
            cy={-50}
            rx={30}
            ry={18}
            fill="#fff"
            opacity={0.28}
            transform="rotate(-25 -42 -50)"
          />
        </g>
        <path
          d={SHAPE[kind]}
          fill="none"
          stroke={LINE}
          strokeWidth={kind === "chispa" || kind === "nexo" ? 6 : 5}
          strokeLinejoin="round"
        />
        {kind === "pulso"
          ? [-1, 1].map((s) => (
              <path
                key={s}
                d={`M ${s * 34 - 20} 4 A 20 20 0 0 1 ${s * 34 + 20} 4`}
                fill="none"
                stroke="#fff"
                strokeWidth={11}
                strokeLinecap="round"
              />
            ))
          : [-1, 1].map((s) => (
              <rect
                key={s}
                x={s * e.sep - e.w / 2 + look * 6}
                y={e.cy - eh / 2}
                width={e.w}
                height={eh}
                rx={e.w / 2}
                fill="#fff"
                stroke={LINE}
                strokeWidth={3}
              />
            ))}
        {[-1, 1].map((s) => (
          <ellipse
            key={s}
            cx={s * (e.sep + 26)}
            cy={e.cy + 34}
            rx={13}
            ry={7}
            fill="#ff8fa0"
            opacity={0.45}
          />
        ))}
        {prop ? <Prop kind={kind} /> : null}
      </g>
    </svg>
  );
};

export const blinkAt = (frame: number, seed: number) => {
  const t = (frame + seed * 41) % 120;
  return t < 3 ? t / 3 : t < 6 ? (6 - t) / 3 : 0;
};
