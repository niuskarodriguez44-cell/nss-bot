import React from "react";
import { AbsoluteFill } from "remotion";
import { Valley } from "./landscape";
import { ellipsePts, mix, rng, wash } from "./paint";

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

export type Screen = "logo" | "tasks" | "done";

/** Pantalla del portátil (coordenadas locales 392x222). */
export const LaptopScreen: React.FC<{
  frame: number;
  screen: Screen;
  t?: number;
}> = ({ frame, screen, t = 1 }) => {
  const chips = [
    { c: "#e6688a", label: "3 correos", y: 46 },
    { c: "#f0bf45", label: "Clase 10:00", y: 96 },
    { c: "#5b78d6", label: "Build ok", y: 146 },
  ];
  return (
    <g>
      <rect x={0} y={0} width={392} height={222} rx={6} fill="#e8f4ee" />
      {screen === "logo" ? (
        <g>
          <circle cx={196} cy={100} r={46} fill="#2f9e8a" />
          <rect x={172} y={80} width={14} height={34} rx={7} fill="#fff" />
          <rect x={206} y={80} width={14} height={34} rx={7} fill="#fff" />
        </g>
      ) : screen === "tasks" ? (
        chips.map((ch, i) => {
          const p = Math.max(0, Math.min(1, t * 3 - i));
          return (
            <g
              key={i}
              transform={`translate(${30 + (1 - p) * 40} ${ch.y})`}
              opacity={p}
            >
              <rect
                x={0}
                y={-20}
                width={332}
                height={40}
                rx={20}
                fill="#fff"
                stroke="#d6e4dc"
                strokeWidth={2}
              />
              <circle cx={22} cy={0} r={11} fill={ch.c} />
              <text
                x={44}
                y={8}
                fontSize={22}
                fontFamily="sans-serif"
                fill="#2a2a30"
              >
                {ch.label}
              </text>
            </g>
          );
        })
      ) : (
        <g>
          <circle cx={196} cy={100} r={52} fill="#2f9e8a" />
          <polyline
            points="170,100 190,120 226,82"
            fill="none"
            stroke="#fff"
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={196}
            y={190}
            textAnchor="middle"
            fontSize={26}
            fontFamily="sans-serif"
            fill="#2a2a30"
          >
            Todo listo
          </text>
        </g>
      )}
      <rect
        x={0}
        y={0}
        width={392}
        height={222}
        rx={6}
        fill="#fff"
        opacity={0.05 + 0.04 * Math.sin(frame / 6)}
      />
    </g>
  );
};

/** Interior del bohío: pared en aguada, ventana con el valle, mesa, portátil, planta y luz. */
export const Room: React.FC<{
  frame: number;
  night?: number;
  screen?: Screen;
  screenT?: number;
  windowTod?: number;
}> = ({ frame, night = 0, screen = "logo", screenT = 1, windowTod = 0.7 }) => {
  const gust = 0.55 + 0.45 * Math.sin(frame * 0.11);
  const wallA = mix("#fbf1dc", "#5a4a62", night);
  const wallB = mix("#d9bf94", "#2c2438", night);
  return (
    <AbsoluteFill style={{ backgroundColor: wallB }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="wallG" cx="62%" cy="38%" r="70%">
            <stop offset="0" stopColor={wallA} />
            <stop offset="1" stopColor={wallB} />
          </radialGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0"
              stopColor="#fff2c8"
              stopOpacity={0.55 * (1 - night)}
            />
            <stop offset="1" stopColor="#fff2c8" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="lamp" cx="30%" cy="55%" r="45%">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity={0.55 * night} />
            <stop offset="1" stopColor="#ffcf7a" stopOpacity={0} />
          </radialGradient>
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
          <Valley
            frame={frame + 400}
            tod={windowTod}
            camX={200}
            house={false}
          />
        </div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect
          x={970}
          y={140}
          width={660}
          height={480}
          fill="none"
          stroke={mix("#8a6440", "#3a2a30", night)}
          strokeWidth={22}
        />
        <line
          x1={1300}
          y1={140}
          x2={1300}
          y2={620}
          stroke={mix("#8a6440", "#3a2a30", night)}
          strokeWidth={14}
        />
        <rect
          x={940}
          y={612}
          width={720}
          height={36}
          fill={mix("#a37a4e", "#3a2a30", night)}
        />
        {[-1, 1].map((s) => {
          const x0 = s < 0 ? 960 : 1640;
          const bulge = (60 + 110 * gust) * s * -1;
          return (
            <path
              key={s}
              d={`M ${x0} 120 Q ${x0 + bulge * 0.4} 360 ${x0 + bulge} 600 L ${x0 + bulge + s * 70} 610 Q ${x0 + s * 80} 360 ${x0 + s * 90} 120 Z`}
              fill={mix("#fffdf6", "#b8b0c8", night)}
              opacity={0.75}
            />
          );
        })}
        <polygon
          points="1000,160 1620,160 1300,1080 260,1080"
          fill="url(#beam)"
          style={{ mixBlendMode: "screen" }}
        />
        <rect
          width={1920}
          height={1080}
          fill="url(#lamp)"
          style={{ mixBlendMode: "screen" }}
        />
        <g style={{ mixBlendMode: "multiply" }}>
          {DESK.map((d, i) => (
            <path
              key={i}
              d={d}
              fill={mix("#b88a58", "#3a2a2a", night)}
              fillOpacity={0.5}
            />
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
        <g transform="translate(330 470)">
          <rect x={0} y={0} width={420} height={250} rx={14} fill="#4a4a56" />
          <g transform="translate(14 14)">
            <LaptopScreen frame={frame} screen={screen} t={screenT} />
          </g>
          <rect x={-40} y={250} width={500} height={22} rx={8} fill="#6a6a76" />
          <rect
            x={0}
            y={0}
            width={420}
            height={250}
            rx={14}
            fill="#bfe8da"
            opacity={0.08 + 0.1 * night}
            style={{ mixBlendMode: "screen" }}
          />
        </g>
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
              d={`M 0 72 Q ${a} ${-10 - i * 8} ${a * 1.6} ${-50 + Math.sin(frame / 20 + i) * 6}`}
              fill="none"
              stroke={mix("#5a9a4a", "#2a3a30", night)}
              strokeWidth={10}
              strokeLinecap="round"
            />
          ))}
        </g>
        {night < 0.5
          ? Array.from({ length: 40 }, (_, i) => {
              const r = rng(300 + i);
              const x = 500 + r() * 1000 + Math.sin(frame / 50 + i) * 30;
              const y = 200 + ((r() * 800 + frame * (0.4 + r() * 0.5)) % 820);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={1.5 + r() * 2.5}
                  fill="#fff8de"
                  opacity={0.6 * (0.5 + 0.5 * Math.sin(frame / 10 + i))}
                />
              );
            })
          : null}
      </svg>
    </AbsoluteFill>
  );
};
