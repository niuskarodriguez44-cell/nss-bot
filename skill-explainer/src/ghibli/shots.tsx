import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cameraStyle } from "../agent/camera";
import { SERIF } from "../agent/theme";
import { INTER } from "../cubanbot/brand";
import { Fireflies, Valley } from "./landscape";
import { ellipsePts, rng, wash, mix } from "./paint";
import { SpiritSvg, Spirit, blinkAt } from "./spirits";

const cl = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const lerp = (f: number, a: number, b: number, x = 0, y = 1) =>
  interpolate(f, [a, b], [x, y], cl);
const smooth = (t: number) => t * t * (3 - 2 * t);
const ALL: Spirit[] = ["cubi", "lupa", "byte", "nexo", "chispa", "pulso"];

const Birds: React.FC<{
  frame: number;
  n?: number;
  y?: number;
  dark?: number;
}> = ({ frame, n = 5, y = 260, dark = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute" }}>
    {Array.from({ length: n }, (_, i) => {
      const x = -120 + ((frame * (2.2 + i * 0.25) + i * 160) % 2300);
      const yy = y + i * 26 + Math.sin(frame / 20 + i) * 12;
      const flap = Math.sin(frame / 3 + i) * 10;
      return (
        <path
          key={i}
          d={`M ${x - 18} ${yy - flap} Q ${x - 8} ${yy - 4} ${x} ${yy} Q ${x + 8} ${yy - 4} ${x + 18} ${yy - flap}`}
          fill="none"
          stroke={mix("#4a4038", "#0a0a14", dark)}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

const Title: React.FC<{
  text: string;
  frame: number;
  a: number;
  b: number;
  y: number;
  size: number;
  italic?: boolean;
  color?: string;
  font?: string;
}> = ({
  text,
  frame,
  a,
  b,
  y,
  size,
  italic,
  color = "#fffaf0",
  font = SERIF,
}) => {
  const o =
    smooth(lerp(frame, a, a + 24)) * (1 - smooth(lerp(frame, b - 20, b)));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        textAlign: "center",
        fontFamily: font,
        fontStyle: italic ? "italic" : "normal",
        fontSize: size,
        color,
        letterSpacing: font === SERIF ? 1 : -1,
        opacity: o,
        transform: `translateY(${(1 - o) * 14}px)`,
        textShadow: "0 4px 30px rgba(60,40,20,0.35)",
        filter: `blur(${(1 - o) * 6}px)`,
      }}
    >
      {text}
    </div>
  );
};

// ------------------------------------------------------------ 1 · amanecer en el valle
export const G1Dawn: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = cameraStyle(f, [
    { f: 0, x: 960, y: 560, s: 1.0 },
    { f: dur, x: 960, y: 540, s: 1.07 },
  ]);
  return (
    <AbsoluteFill>
      <div style={cam}>
        <Valley
          frame={f}
          tod={lerp(f, 0, dur, 0, 0.55)}
          camX={lerp(f, 0, dur, 0, 260)}
          glow={lerp(f, 0, dur, 0.6, 0.2)}
        />
        <Birds frame={f} />
      </div>
      <Title
        text="CubanBot"
        frame={f}
        a={55}
        b={dur}
        y={360}
        size={150}
        italic
      />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 2 · interior: Cubi despierta
const WALL = wash(
  [
    [-60, -60],
    [1980, -60],
    [1980, 760],
    [-60, 760],
  ],
  { layers: 5, amp: 30, seed: 41 },
);
const BLOOMS = Array.from({ length: 14 }, (_, i) => {
  const r = rng(60 + i);
  return {
    d: wash(
      ellipsePts(r() * 1920, r() * 700, 160 + r() * 200, 120 + r() * 140, 12),
      { layers: 2, amp: 40, seed: 70 + i },
    ),
    c: ["#f6d9a8", "#f2c9c2", "#cfdcc8", "#d9d2e8"][i % 4],
  };
});
const DESK = wash(
  [
    [-40, 720],
    [1960, 700],
    [1960, 1120],
    [-40, 1120],
  ],
  { layers: 4, amp: 6, seed: 9 },
);

export const G2Wake: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wake = lerp(f, 40, 52);
  const hop = spring({
    frame: f - 86,
    fps,
    config: { damping: 9, stiffness: 160 },
  });
  const lift = Math.sin(Math.min(1, Math.max(0, (f - 86) / 14)) * Math.PI) * 50;
  const stretch = Math.sin(lerp(f, 56, 80) * Math.PI) * -0.9;
  const cam = cameraStyle(f, [
    { f: 0, x: 960, y: 540, s: 1.0 },
    { f: dur, x: 1250, y: 560, s: 1.28 },
  ]);
  const gust = 0.55 + 0.45 * Math.sin(f * 0.11);
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3e2c4" }}>
      <div style={cam}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <radialGradient id="wallG" cx="62%" cy="38%" r="70%">
              <stop offset="0" stopColor="#fbf1dc" />
              <stop offset="1" stopColor="#d9bf94" />
            </radialGradient>
            <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff2c8" stopOpacity={0.55} />
              <stop offset="1" stopColor="#fff2c8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#wallG)" />
          <g style={{ mixBlendMode: "multiply" }}>
            {WALL.map((d, i) => (
              <path key={i} d={d} fill="#f0dcb5" fillOpacity={0.18} />
            ))}
            {BLOOMS.map((b, i) =>
              b.d.map((d, j) => (
                <path key={`${i}-${j}`} d={d} fill={b.c} fillOpacity={0.06} />
              )),
            )}
          </g>
        </svg>
        {/* Ventana con el valle */}
        <div
          style={{
            position: "absolute",
            left: 980,
            top: 150,
            width: 640,
            height: 460,
            overflow: "hidden",
            borderRadius: 6,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -420,
              top: -170,
              width: 1920,
              height: 1080,
              transform: "scale(0.62)",
              transformOrigin: "50% 40%",
            }}
          >
            <Valley frame={f + 400} tod={0.7} camX={200} house={false} />
          </div>
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <rect
            x={970}
            y={140}
            width={660}
            height={480}
            fill="none"
            stroke="#8a6440"
            strokeWidth={22}
          />
          <line
            x1={1300}
            y1={140}
            x2={1300}
            y2={620}
            stroke="#8a6440"
            strokeWidth={14}
          />
          <rect x={940} y={612} width={720} height={36} fill="#a37a4e" />
          {/* cortinas */}
          {[-1, 1].map((s) => {
            const x0 = s < 0 ? 960 : 1640;
            const bulge = (60 + 110 * gust) * s * -1;
            return (
              <path
                key={s}
                d={`M ${x0} 120 Q ${x0 + bulge * 0.4} 360 ${x0 + bulge} 600 L ${x0 + bulge + s * 70} 610 Q ${x0 + s * 80} 360 ${x0 + s * 90} 120 Z`}
                fill="#fffdf6"
                opacity={0.75}
              />
            );
          })}
          {/* rayos de luz */}
          <polygon
            points="1000,160 1620,160 1300,1080 260,1080"
            fill="url(#beam)"
            style={{ mixBlendMode: "screen" }}
          />
          {/* mesa */}
          <g style={{ mixBlendMode: "multiply" }}>
            {DESK.map((d, i) => (
              <path key={i} d={d} fill="#b88a58" fillOpacity={0.5} />
            ))}
          </g>
          <rect
            x={-40}
            y={700}
            width={1980}
            height={14}
            fill="#8a6440"
            opacity={0.6}
          />
          {/* portátil */}
          <g transform="translate(330 470)">
            <rect x={0} y={0} width={420} height={250} rx={14} fill="#4a4a56" />
            <rect
              x={14}
              y={14}
              width={392}
              height={222}
              rx={6}
              fill="#dff3ec"
            />
            <circle cx={210} cy={112} r={46} fill="#2f9e8a" />
            <rect x={186} y={92} width={14} height={34} rx={7} fill="#fff" />
            <rect x={220} y={92} width={14} height={34} rx={7} fill="#fff" />
            <rect
              x={-40}
              y={250}
              width={500}
              height={22}
              rx={8}
              fill="#6a6a76"
            />
          </g>
          {/* planta */}
          <g transform="translate(860 560)">
            <path
              d="M -40 150 L 40 150 L 30 70 L -30 70 Z"
              fill="#c8704a"
              stroke="#4a3428"
              strokeWidth={4}
            />
            {[-50, -20, 10, 40].map((a, i) => (
              <path
                key={i}
                d={`M 0 72 Q ${a} ${-10 - i * 8} ${a * 1.6} ${-50 + Math.sin(f / 20 + i) * 6}`}
                fill="none"
                stroke="#5a9a4a"
                strokeWidth={10}
                strokeLinecap="round"
              />
            ))}
          </g>
          {/* motas de polvo en la luz */}
          {Array.from({ length: 40 }, (_, i) => {
            const r = rng(300 + i);
            const x = 500 + r() * 1000 + Math.sin(f / 50 + i) * 30;
            const y = 200 + ((r() * 800 + f * (0.4 + r() * 0.5)) % 820);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={1.5 + r() * 2.5}
                fill="#fff8de"
                opacity={0.6 * (0.5 + 0.5 * Math.sin(f / 10 + i))}
              />
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: 1200, top: 410 - lift }}>
          <SpiritSvg
            kind="cubi"
            size={230}
            blink={1 - wake + blinkAt(f, 1) * wake}
            squash={stretch + (1 - hop) * 0.3 * (f > 86 ? 1 : 0)}
            prop
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 3 · el equipo cruza el campo
export const G3Field: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const camX = lerp(f, 0, dur, 300, 820);
  const cam = cameraStyle(f, [
    { f: 0, x: 960, y: 560, s: 1.06 },
    { f: dur, x: 960, y: 540, s: 1.0 },
  ]);
  return (
    <AbsoluteFill>
      <div style={cam}>
        <Valley frame={f + 600} tod={1} camX={camX} />
        {ALL.map((k, i) => {
          const x =
            220 +
            i * 260 +
            lerp(f, 0, dur, -120, 160) +
            Math.sin(f / 22 + i) * 14;
          const y = 640 + Math.sin(f / 14 + i * 1.3) * 22 - (i % 2) * 70;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: x,
                top: y,
                transform: `rotate(${Math.sin(f / 18 + i) * 6}deg)`,
              }}
            >
              <SpiritSvg
                kind={k}
                size={k === "cubi" ? 200 : 160}
                blink={blinkAt(f, i)}
                prop
                look={0.6}
              />
            </div>
          );
        })}
        <ForeGrass frame={f} speed={2.4} />
        {/* semillas de diente de león */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: 22 }, (_, i) => {
            const r = rng(700 + i);
            const x = ((r() * 2200 + f * (1.5 + r() * 1.5)) % 2200) - 140;
            const y = 300 + r() * 600 + Math.sin(f / 25 + i) * 30;
            return (
              <g key={i} opacity={0.85}>
                {Array.from({ length: 6 }, (_, k) => (
                  <line
                    key={k}
                    x1={x}
                    y1={y}
                    x2={x + Math.cos(k) * 9}
                    y2={y + Math.sin(k) * 9}
                    stroke="#fffbee"
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/** Hierba muy cercana, desenfocada, que pasa por delante (profundidad). */
const FG = (() => {
  const r = rng(321);
  return Array.from({ length: 46 }, () => ({
    x: r() * 2400,
    h: 180 + r() * 220,
    w: 18 + r() * 16,
    p: r() * 6,
    c: r() < 0.5,
  }));
})();
const ForeGrass: React.FC<{ frame: number; speed: number }> = ({
  frame,
  speed,
}) => (
  <svg
    width={1920}
    height={1080}
    style={{ position: "absolute", filter: "blur(3px)" }}
  >
    {FG.map((b, i) => {
      const x = ((((b.x - frame * speed) % 2400) + 2400) % 2400) - 240;
      const tip = 20 + 16 * Math.sin(frame / 12 + b.p);
      return (
        <path
          key={i}
          d={`M ${x - b.w / 2} 1100 Q ${x + tip * 0.3} ${1100 - b.h * 0.6} ${x + tip} ${1100 - b.h} Q ${x + tip * 0.3 + 3} ${1100 - b.h * 0.5} ${x + b.w / 2} 1100 Z`}
          fill={b.c ? "#5f9a42" : "#78b052"}
        />
      );
    })}
  </svg>
);

// ------------------------------------------------------------ 4 · montaje (tres planos cortos)
/** Fondo del montaje: el mismo valle, desenfocado como con poca profundidad de campo. */
const SoftSky: React.FC<{
  top: string;
  bot: string;
  frame?: number;
  tod?: number;
  camX?: number;
}> = ({ frame = 0, tod = 1, camX = 400 }) => (
  <AbsoluteFill style={{ filter: "blur(7px)", transform: "scale(1.06)" }}>
    <Valley frame={frame} tod={tod} camX={camX} house={false} />
  </AbsoluteFill>
);

export const G4aLupa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = cameraStyle(f, [
    { f: 0, x: 960, y: 560, s: 1.15 },
    { f: dur, x: 960, y: 540, s: 1.0 },
  ]);
  return (
    <AbsoluteFill>
      <SoftSky top="" bot="" frame={f + 700} tod={1} camX={500} />
      <div style={cam}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: 16 }, (_, i) => {
            const r = rng(40 + i);
            const a = f / (60 + r() * 40) + i;
            const R = 260 + r() * 320;
            const x = 960 + Math.cos(a) * R;
            const y = 520 + Math.sin(a) * R * 0.45;
            return (
              <g
                key={i}
                transform={`translate(${x} ${y}) rotate(${Math.sin(a) * 25})`}
              >
                <rect
                  x={-40}
                  y={-52}
                  width={80}
                  height={104}
                  rx={4}
                  fill="#fffaf0"
                  stroke="#4a3428"
                  strokeWidth={3}
                />
                {[0, 1, 2, 3].map((k) => (
                  <line
                    key={k}
                    x1={-26}
                    y1={-30 + k * 18}
                    x2={26 - (k % 2) * 14}
                    y2={-30 + k * 18}
                    stroke="#b8a888"
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 960 - 190,
            top: 520 - 190 + Math.sin(f / 12) * 10,
          }}
        >
          <SpiritSvg
            kind="lupa"
            size={380}
            blink={blinkAt(f, 3)}
            prop
            look={Math.sin(f / 15)}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const G4bByte: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = cameraStyle(f, [
    { f: 0, x: 960, y: 600, s: 1.0 },
    { f: dur, x: 1000, y: 520, s: 1.12 },
  ]);
  return (
    <AbsoluteFill>
      <SoftSky top="" bot="" frame={f + 780} tod={1.3} camX={900} />
      <div style={cam}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <ellipse cx={1080} cy={900} rx={520} ry={60} fill="#9cc47a" />
          {Array.from({ length: 5 }, (_, i) => {
            const t0 = 4 + i * 10;
            const s = spring({
              frame: f - t0,
              fps,
              config: { damping: 11, stiffness: 170 },
            });
            const y = 840 - i * 92 - (1 - s) * 500;
            return (
              <g
                key={i}
                transform={`translate(${1080 + (i % 2) * 10} ${y})`}
                opacity={f >= t0 ? 1 : 0}
              >
                <rect
                  x={-50}
                  y={-46}
                  width={100}
                  height={92}
                  rx={12}
                  fill="#ffe08a"
                  stroke="#4a3428"
                  strokeWidth={5}
                />
                <text
                  x={0}
                  y={16}
                  textAnchor="middle"
                  fontSize={46}
                  fontWeight={800}
                  fill="#4a3428"
                  fontFamily="monospace"
                >
                  {"{}"}
                </text>
              </g>
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 560 - Math.abs(Math.sin(f / 7)) * 30,
          }}
        >
          <SpiritSvg
            kind="byte"
            size={300}
            blink={blinkAt(f, 2)}
            squash={Math.max(0, Math.sin(f / 7)) * 0.4}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 1010,
            top: 250 - lerp(f, 45, 60, -200, 0),
            opacity: lerp(f, 45, 52),
          }}
        >
          <SpiritSvg kind="chispa" size={150} blink={blinkAt(f, 5)} prop />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const G4cPulso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = cameraStyle(f, [
    { f: 0, x: 900, y: 600, s: 1.1 },
    { f: dur, x: 1050, y: 470, s: 1.0 },
  ]);
  return (
    <AbsoluteFill>
      <SoftSky top="" bot="" frame={f + 860} tod={1.1} camX={1300} />
      <div style={cam}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path
            d="M -100 1100 Q 500 760 1100 880 Q 1600 980 2100 860 L 2100 1200 L -100 1200 Z"
            fill="#7eb366"
          />
          {/* molino de Nexo al fondo */}
          <g transform="translate(1560 700)">
            <rect x={-10} y={0} width={20} height={200} fill="#c9b79a" />
            <g transform={`rotate(${f * 4})`}>
              {[0, 90, 180, 270].map((a) => (
                <rect
                  key={a}
                  x={-8}
                  y={-110}
                  width={16}
                  height={110}
                  rx={6}
                  fill="#f6f0e0"
                  stroke="#4a3428"
                  strokeWidth={3}
                  transform={`rotate(${a})`}
                />
              ))}
            </g>
          </g>
          {Array.from({ length: 7 }, (_, i) => {
            const t = Math.max(0, (f - i * 6) / 50);
            if (t <= 0) return null;
            const x = 640 + t * (700 + i * 90);
            const y = 640 - t * (360 + i * 40) + Math.sin(t * 6 + i) * 30;
            const flap = Math.sin(f / 3 + i) * 12;
            return (
              <g
                key={i}
                transform={`translate(${x} ${y}) rotate(-12)`}
                opacity={Math.min(1, 2.5 - t)}
              >
                <path
                  d={`M -24 ${-flap} L 0 6 L 24 ${-flap} L 0 -4 Z`}
                  fill="#fffdf4"
                  stroke="#4a3428"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 470,
            top: 560 + Math.sin(f / 10) * 8,
          }}
        >
          <SpiritSvg kind="pulso" size={280} prop />
        </div>
        <div style={{ position: "absolute", left: 1460, top: 800 }}>
          <SpiritSvg kind="nexo" size={130} blink={blinkAt(f, 4)} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 5 · atardecer: regreso a casa
export const G5Dusk: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const tod = lerp(f, 0, dur, 1.7, 2.6);
  const cam = cameraStyle(f, [
    { f: 0, x: 960, y: 540, s: 1.0 },
    { f: dur, x: 1060, y: 600, s: 1.14 },
  ]);
  return (
    <AbsoluteFill>
      <div style={cam}>
        <Valley
          frame={f + 900}
          tod={tod}
          camX={-40}
          glow={lerp(f, dur * 0.45, dur * 0.65)}
        />
        <Birds frame={f + 200} n={4} y={200} dark={0.4} />
        {ALL.map((k, i) => {
          const t = smooth(lerp(f, i * 6, dur - 10));
          const x = 200 + i * 150 + t * (980 + 120 - (200 + i * 150));
          const y =
            420 + i * 18 + t * (600 - 420) - Math.sin(t * Math.PI) * 120;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: x,
                top: y,
                opacity: 1 - lerp(t, 0.85, 1),
              }}
            >
              <SpiritSvg
                kind={k}
                size={110 - t * 50}
                blink={blinkAt(f, i)}
                night={lerp(f, 0, dur, 0.1, 0.4)}
              />
            </div>
          );
        })}
        <Fireflies
          frame={f}
          n={14}
          area={[200, 700, 1800, 1050]}
          opacity={lerp(f, dur * 0.5, dur)}
        />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 6 · noche y título
export const G6Night: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = cameraStyle(f, [
    { f: 0, x: 1100, y: 640, s: 1.16 },
    { f: dur, x: 960, y: 540, s: 1.0 },
  ]);
  return (
    <AbsoluteFill>
      <div style={cam}>
        <Valley frame={f + 1100} tod={3} camX={-40} glow={1} />
        {ALL.map((k, i) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 1020 + i * 34 - 20,
              top: 700 + Math.sin(f / 16 + i) * 3 - (k === "cubi" ? 14 : 0),
            }}
          >
            <SpiritSvg
              kind={k}
              size={k === "cubi" ? 70 : 54}
              blink={blinkAt(f, i) || (f > dur - 30 ? 1 : 0)}
              night={0.35}
            />
          </div>
        ))}
        <Fireflies frame={f + 50} n={34} area={[0, 560, 1920, 1080]} />
      </div>
      <Title
        text="CubanBot."
        frame={f}
        a={30}
        b={dur + 40}
        y={250}
        size={160}
        italic
      />
      <Title
        text="Tu equipo, de sol a sol."
        frame={f}
        a={62}
        b={dur + 40}
        y={450}
        size={46}
        font={INTER}
      />
      <Title
        text="Próximamente"
        frame={f}
        a={100}
        b={dur + 40}
        y={540}
        size={40}
        italic
        color="#ffe3a0"
      />
    </AbsoluteFill>
  );
};
