import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cameraStyle, CamKey } from "../agent/camera";
import { SERIF } from "../agent/theme";
import { INTER } from "../cubanbot/brand";
import { Fireflies, Valley } from "./landscape";
import { rng } from "./paint";
import { Room } from "./room";
import { SpiritSvg, Spirit, blinkAt } from "./spirits";

const cl = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const lerp = (f: number, a: number, b: number, x = 0, y = 1) =>
  interpolate(f, [a, b], [x, y], cl);
const smooth = (t: number) => t * t * (3 - 2 * t);
const ALL: Spirit[] = ["cubi", "lupa", "byte", "nexo", "chispa", "pulso"];
type S = { dur: number };

/** Mantiene el encuadre dentro del mundo pintado (1920x1080) para no ver los bordes. */
const clampKey = (k: CamKey): CamKey => {
  const hw = 960 / k.s;
  const hh = 540 / k.s;
  return { ...k, x: Math.min(1920 - hw, Math.max(hw, k.x)), y: Math.min(1080 - hh, Math.max(hh, k.y)) };
};

/** Cámara con keyframes y una leve respiración "en mano". */
const Cam: React.FC<{
  keys: CamKey[];
  jitter?: number;
  children: React.ReactNode;
}> = ({ keys, jitter = 1, children }) => {
  const f = useCurrentFrame();
  const jx = (Math.sin(f / 23) * 3 + Math.sin(f / 7.3) * 1.1) * jitter;
  const jy = (Math.cos(f / 19) * 2.4 + Math.sin(f / 9.1) * 0.9) * jitter;
  return (
    <AbsoluteFill
      style={{ transform: `translate(${jx}px, ${jy}px) scale(1.02)` }}
    >
      <div style={cameraStyle(f, keys.map(clampKey))}>{children}</div>
    </AbsoluteFill>
  );
};

const Birds: React.FC<{
  frame: number;
  n?: number;
  y?: number;
  scale?: number;
}> = ({ frame, n = 6, y = 260, scale = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute" }}>
    {Array.from({ length: n }, (_, i) => {
      const x = -120 + ((frame * (2.4 + i * 0.3) + i * 170) % 2300);
      const yy = y + i * 24 + Math.sin(frame / 20 + i) * 12;
      const flap = Math.sin(frame / 3 + i) * 10 * scale;
      const w = 18 * scale;
      return (
        <path
          key={i}
          d={`M ${x - w} ${yy - flap} Q ${x - w / 2} ${yy - 4} ${x} ${yy} Q ${x + w / 2} ${yy - 4} ${x + w} ${yy - flap}`}
          fill="none"
          stroke="#4a4038"
          strokeWidth={3.5 * scale}
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

const Flare: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <svg
    width={1920}
    height={1080}
    style={{ position: "absolute", mixBlendMode: "screen" }}
  >
    <defs>
      <radialGradient id="fl">
        <stop offset="0" stopColor="#fff6dc" stopOpacity={0.9} />
        <stop offset="1" stopColor="#ffcf8a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={260} fill="url(#fl)" opacity={o} />
    {[0.35, 0.6, 0.85].map((k, i) => (
      <circle
        key={i}
        cx={x + (960 - x) * k * 2}
        cy={y + (540 - y) * k * 2}
        r={30 + i * 26}
        fill="#ffe2b0"
        opacity={o * 0.18}
      />
    ))}
  </svg>
);

// ---------------------------------------------------------------- P1 · cielo, cámara baja hacia el valle
export const P1Sky: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 1100, y: 120, s: 2.1 },
        { f: dur, x: 1050, y: 330, s: 1.7 },
      ]}
    >
      <Valley frame={f} tod={0.1} camX={0} glow={0.6} />
      <Flare x={1180} y={460} o={0.8} />
    </Cam>
  );
};

// ---------------------------------------------------------------- P2 · gran plano del valle
export const P2Wide: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 900, y: 560, s: 1.08 },
        { f: dur, x: 1020, y: 540, s: 1.0 },
      ]}
    >
      <Valley
        frame={f + 66}
        tod={lerp(f, 0, dur, 0.2, 0.45)}
        camX={lerp(f, 0, dur, 0, 180)}
        glow={0.5}
      />
      <Birds frame={f} />
    </Cam>
  );
};

// ---------------------------------------------------------------- P3 · palmas en primer plano, foco que cambia
export const P3Palms: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const focus = smooth(lerp(f, 10, dur - 6));
  return (
    <Cam
      keys={[
        { f: 0, x: 520, y: 330, s: 2.0 },
        { f: dur, x: 700, y: 400, s: 1.75 },
      ]}
    >
      <AbsoluteFill style={{ filter: `blur(${focus * 5}px)` }}>
        <Valley frame={f + 156} tod={0.5} camX={200} glow={0.4} />
      </AbsoluteFill>
    </Cam>
  );
};

// ---------------------------------------------------------------- P4 · empuje hasta la ventana del bohío (zoom que atraviesa)
export const P4ToWindow: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const warm = lerp(f, dur - 14, dur);
  return (
    <AbsoluteFill>
      <Cam
        keys={[
          { f: 0, x: 1050, y: 640, s: 1.3 },
          { f: dur - 24, x: 1030, y: 660, s: 3.2 },
          { f: dur, x: 1032, y: 662, s: 9 },
        ]}
        jitter={0.6}
      >
        <Valley
          frame={f + 204}
          tod={0.55}
          camX={60}
          glow={lerp(f, 0, dur, 0.4, 1)}
        />
      </Cam>
      <AbsoluteFill style={{ backgroundColor: "#ffe7b8", opacity: warm }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- P5 · Cubi dormido (primerísimo plano)
export const P5Sleep: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const breath = Math.sin(f / 11) * 0.12;
  return (
    <AbsoluteFill>
      <Cam
        keys={[
          { f: 0, x: 1310, y: 520, s: 2.0 },
          { f: dur, x: 1310, y: 510, s: 2.25 },
        ]}
      >
        <Room frame={f} />
        <div style={{ position: "absolute", left: 1200, top: 410 }}>
          <SpiritSvg kind="cubi" size={230} blink={1} squash={breath} prop />
        </div>
        {/* "Zzz" */}
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 20) % 60) / 60;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 1400 + t * 60,
                top: 400 - t * 90,
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 30 + i * 6,
                color: "#6b5a48",
                opacity: Math.sin(t * Math.PI) * 0.8,
              }}
            >
              z
            </div>
          );
        })}
      </Cam>
      <AbsoluteFill
        style={{ backgroundColor: "#ffe7b8", opacity: lerp(f, 0, 12, 1, 0) }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- P6 · los ojos se abren (corte en acción)
export const P6Eyes: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const open = f < 8 ? 1 : f < 12 ? 1 - (f - 8) / 4 : blinkAt(f + 50, 2) * 0.8;
  return (
    <Cam
      keys={[
        { f: 0, x: 960, y: 520, s: 1.0 },
        { f: dur, x: 960, y: 530, s: 1.08 },
      ]}
      jitter={0.5}
    >
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 60% 40%, #fbf1dc, #d9bf94)",
        }}
      />
      <div style={{ position: "absolute", left: 960 - 800, top: 540 - 760 }}>
        <SpiritSvg
          kind="cubi"
          size={1600}
          blink={open}
          look={lerp(f, 16, 28, 0, -0.8)}
        />
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------- P7 · se estira y salta hacia el portátil
export const P7Hop: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stretch = Math.sin(lerp(f, 0, 18) * Math.PI) * -1;
  const anticip = lerp(f, 18, 26) * (1 - lerp(f, 26, 28));
  const jump = smooth(lerp(f, 26, 52));
  const land = spring({
    frame: f - 52,
    fps,
    config: { damping: 8, stiffness: 200 },
  });
  const x = 1200 + (760 - 1200) * jump;
  const y = 410 - Math.sin(jump * Math.PI) * 260 + (f > 52 ? 30 : 0);
  const squash =
    f < 26
      ? stretch * 0.9 + anticip * 0.6
      : f < 52
        ? -0.5 * Math.sin(jump * Math.PI)
        : (1 - land) * 0.8;
  return (
    <Cam
      keys={[
        { f: 0, x: 1180, y: 520, s: 1.45 },
        { f: 30, x: 1000, y: 520, s: 1.3 },
        { f: dur, x: 760, y: 580, s: 1.55 },
      ]}
    >
      <Room
        frame={f + 66}
        screen={f > 56 ? "tasks" : "logo"}
        screenT={lerp(f, 56, 72)}
      />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `rotate(${(jump > 0 && jump < 1 ? -14 : 0) * Math.sin(jump * Math.PI)}deg)`,
        }}
      >
        <SpiritSvg
          kind="cubi"
          size={230}
          blink={blinkAt(f, 1)}
          squash={squash}
          prop
          look={-0.7}
        />
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------- P8 · inserto de la pantalla
export const P8Screen: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 540, y: 600, s: 3.2 },
        { f: dur, x: 540, y: 590, s: 3.6 },
      ]}
      jitter={0.8}
    >
      <Room frame={f + 140} screen="tasks" screenT={lerp(f, 0, 30, 0.34, 1)} />
    </Cam>
  );
};

// ---------------------------------------------------------------- P9 · el equipo sale al campo (travelling)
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
const ForeGrass: React.FC<{ frame: number; speed: number; blur?: number }> = ({
  frame,
  speed,
  blur = 3,
}) => (
  <svg
    width={1920}
    height={1080}
    style={{ position: "absolute", filter: `blur(${blur}px)` }}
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

export const P9Field: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 900, y: 560, s: 1.12 },
        { f: dur, x: 1020, y: 540, s: 1.0 },
      ]}
    >
      <Valley frame={f + 600} tod={1} camX={lerp(f, 0, dur, 300, 900)} />
      {ALL.map((k, i) => {
        const x =
          120 +
          i * 270 +
          lerp(f, 0, dur, -160, 200) +
          Math.sin(f / 22 + i) * 14;
        const y = 640 + Math.sin(f / 14 + i * 1.3) * 26 - (i % 2) * 80;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `rotate(${Math.sin(f / 18 + i) * 7}deg)`,
            }}
          >
            <SpiritSvg
              kind={k}
              size={k === "cubi" ? 240 : 200}
              blink={blinkAt(f, i)}
              prop
              look={0.6}
              squash={Math.sin(f / 9 + i) * 0.12}
            />
          </div>
        );
      })}
      <ForeGrass frame={f} speed={3} />
    </Cam>
  );
};

// ---------------------------------------------------------------- P10 · contrapicado: pasan volando sobre la cámara
export const P10FlyOver: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam
        keys={[
          { f: 0, x: 960, y: 260, s: 1.9 },
          { f: dur, x: 960, y: 230, s: 1.8 },
        ]}
        jitter={1.4}
      >
        <Valley frame={f + 700} tod={1} camX={700} house={false} />
      </Cam>
      {ALL.map((k, i) => {
        const t = (f - i * 5) / 26;
        if (t < 0 || t > 1.3) return null;
        const x = -700 + t * 2700;
        const y = 120 + i * 60 + Math.sin(t * 4) * 30;
        const size = 520 + (i % 3) * 120;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              filter: `blur(${4 + (i % 2) * 3}px)`,
              transform: `rotate(${10 - t * 20}deg)`,
            }}
          >
            <SpiritSvg kind={k} size={size} blink={0} look={1} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- P11-P14 · montaje
const Blurred: React.FC<{ frame: number; tod: number; camX: number }> = ({
  frame,
  tod,
  camX,
}) => (
  <AbsoluteFill style={{ filter: "blur(8px)", transform: "scale(1.08)" }}>
    <Valley frame={frame} tod={tod} camX={camX} house={false} />
  </AbsoluteFill>
);

export const P11Lupa: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 960, y: 560, s: 1.25 },
        { f: dur, x: 1010, y: 520, s: 1.45 },
      ]}
    >
      <Blurred frame={f + 700} tod={1} camX={500} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {Array.from({ length: 18 }, (_, i) => {
          const r = rng(40 + i);
          const a = f / (40 + r() * 30) + i;
          const R = 240 + r() * 340;
          const x = 960 + Math.cos(a) * R;
          const y = 520 + Math.sin(a) * R * 0.45;
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${Math.sin(a) * 25}) scale(${0.8 + (0.4 * (Math.sin(a) + 1)) / 2})`}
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
          left: 770,
          top: 330 + Math.sin(f / 10) * 12,
        }}
      >
        <SpiritSvg
          kind="lupa"
          size={380}
          blink={blinkAt(f, 3)}
          prop
          look={Math.sin(f / 9)}
        />
      </div>
    </Cam>
  );
};

export const P12Byte: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Cam
      keys={[
        { f: 0, x: 1000, y: 640, s: 1.35 },
        { f: dur, x: 1000, y: 520, s: 1.1 },
      ]}
    >
      <Blurred frame={f + 780} tod={1.25} camX={900} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <ellipse cx={1080} cy={900} rx={520} ry={60} fill="#9cc47a" />
        {Array.from({ length: 5 }, (_, i) => {
          const t0 = i * 8;
          const s = spring({
            frame: f - t0,
            fps,
            config: { damping: 10, stiffness: 190 },
          });
          const y = 840 - i * 92 - (1 - s) * 520;
          const sq = f >= t0 + 6 && f < t0 + 10 ? 0.12 : 0;
          return (
            <g
              key={i}
              transform={`translate(${1080 + (i % 2) * 10} ${y}) scale(${1 + sq} ${1 - sq})`}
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
          top: 560 - Math.abs(Math.sin(f / 6)) * 40,
        }}
      >
        <SpiritSvg
          kind="byte"
          size={300}
          blink={blinkAt(f, 2)}
          squash={Math.max(0, Math.sin(f / 6 + 1.6)) * 0.45}
          look={0.8}
        />
      </div>
    </Cam>
  );
};

export const P13Pulso: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 760, y: 640, s: 1.3 },
        { f: dur, x: 1100, y: 420, s: 1.05 },
      ]}
    >
      <Blurred frame={f + 860} tod={1.1} camX={1300} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path
          d="M -100 1100 Q 500 760 1100 880 Q 1600 980 2100 860 L 2100 1200 L -100 1200 Z"
          fill="#7eb366"
        />
        {Array.from({ length: 7 }, (_, i) => {
          const t = Math.max(0, (f - 6 - i * 5) / 40);
          if (t <= 0) return null;
          const x = 640 + t * (820 + i * 90);
          const y = 640 - t * (380 + i * 40) + Math.sin(t * 6 + i) * 30;
          const flap = Math.sin(f / 3 + i) * 12;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(-12)`}>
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
          top: 560 - Math.max(0, Math.sin(lerp(f, 0, 12) * Math.PI)) * 40,
        }}
      >
        <SpiritSvg
          kind="pulso"
          size={280}
          prop
          squash={lerp(f, 0, 6, 0.4, 0)}
        />
      </div>
    </Cam>
  );
};

/** Corte por coincidencia: un pájaro de papel cruza el cielo y nos lleva al molino de Nexo y a Chispa. */
export const P14Wind: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const bx = lerp(f, 0, 26, 760, 2100);
  const by = lerp(f, 0, 26, 520, 260);
  return (
    <Cam
      keys={[
        { f: 0, x: 900, y: 480, s: 1.5 },
        { f: 22, x: 1300, y: 520, s: 1.3 },
        { f: dur, x: 1350, y: 560, s: 1.15 },
      ]}
    >
      <Blurred frame={f + 920} tod={1.4} camX={1500} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path
          d="M -100 1100 Q 700 800 1300 900 Q 1700 960 2100 880 L 2100 1200 L -100 1200 Z"
          fill="#86b45e"
        />
        <g transform="translate(1330 680)">
          <rect x={-12} y={0} width={24} height={240} fill="#c9b79a" />
          <g transform={`rotate(${f * 7})`}>
            {[0, 90, 180, 270].map((a) => (
              <rect
                key={a}
                x={-10}
                y={-140}
                width={20}
                height={140}
                rx={8}
                fill="#f6f0e0"
                stroke="#4a3428"
                strokeWidth={3}
                transform={`rotate(${a})`}
              />
            ))}
          </g>
          <circle r={12} fill="#4a3428" />
        </g>
        <g transform={`translate(${bx} ${by}) rotate(-14) scale(2.2)`}>
          <path
            d={`M -24 ${-Math.sin(f / 3) * 12} L 0 6 L 24 ${-Math.sin(f / 3) * 12} L 0 -4 Z`}
            fill="#fffdf4"
            stroke="#4a3428"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>
        {Array.from({ length: 12 }, (_, i) => {
          const t = ((f * 1.5 + i * 9) % 40) / 40;
          return (
            <circle
              key={i}
              cx={1600 + Math.cos(i) * 140 * t}
              cy={430 - t * 200 + Math.sin(i) * 60 * t}
              r={5 * (1 - t)}
              fill="#fff3a0"
              opacity={1 - t}
            />
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 1060, top: 690 }}>
        <SpiritSvg
          kind="nexo"
          size={190}
          blink={blinkAt(f, 4)}
          look={1}
          squash={Math.sin(f / 5) * 0.12}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 1520,
          top: 330 + Math.sin(f / 7) * 18,
        }}
      >
        <SpiritSvg kind="chispa" size={180} blink={blinkAt(f, 5)} prop />
      </div>
    </Cam>
  );
};

// ---------------------------------------------------------------- P15 · time-lapse al atardecer
export const P15Timelapse: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 960, y: 520, s: 1.22 },
        { f: dur, x: 960, y: 540, s: 1.0 },
      ]}
      jitter={0.4}
    >
      <Valley
        frame={f * 7 + 1000}
        tod={lerp(f, 0, dur, 1.0, 2.35)}
        camX={-40}
        glow={lerp(f, dur * 0.6, dur, 0, 0.6)}
      />
    </Cam>
  );
};

// ---------------------------------------------------------------- P16 · regreso a casa
export const P16Return: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam
      keys={[
        { f: 0, x: 960, y: 560, s: 1.0 },
        { f: dur, x: 1150, y: 700, s: 1.6 },
      ]}
    >
      <Valley
        frame={f + 1200}
        tod={lerp(f, 0, dur, 2.35, 2.7)}
        camX={-40}
        glow={1}
      />
      {ALL.map((k, i) => {
        const t = smooth(lerp(f, i * 5, dur - 8));
        const x = 300 + i * 120 + t * (1150 - (300 + i * 120));
        const y = 380 + i * 22 + t * (650 - 380) - Math.sin(t * Math.PI) * 150;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              opacity: 1 - lerp(t, 0.88, 1),
              transform: `rotate(${Math.sin(f / 9 + i) * 8}deg)`,
            }}
          >
            <SpiritSvg
              kind={k}
              size={130 - t * 70}
              blink={blinkAt(f, i)}
              night={0.3}
            />
          </div>
        );
      })}
      <Fireflies
        frame={f}
        n={16}
        area={[200, 700, 1800, 1050]}
        opacity={lerp(f, 20, dur)}
      />
    </Cam>
  );
};

// ---------------------------------------------------------------- P17 · noche en el bohío: todo listo
export const P17Done: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  const yawn = Math.sin(lerp(f, 40, 70) * Math.PI);
  return (
    <Cam
      keys={[
        { f: 0, x: 620, y: 620, s: 1.6 },
        { f: dur, x: 700, y: 600, s: 1.35 },
      ]}
    >
      <Room frame={f + 300} night={0.85} screen="done" windowTod={3} />
      {ALL.map((k, i) => {
        const x = 930 + i * 78;
        const y = 606 + Math.sin(f / 12 + i) * 4;
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y }}>
            <SpiritSvg
              kind={k}
              size={k === "cubi" ? 130 : 105}
              blink={
                k === "cubi"
                  ? Math.max(blinkAt(f, i), yawn * 0.7)
                  : blinkAt(f, i)
              }
              squash={k === "cubi" ? -yawn * 0.5 : 0}
              night={0.3}
            />
          </div>
        );
      })}
    </Cam>
  );
};

// ---------------------------------------------------------------- P18 · zoom hacia atrás: noche y títulos
const Title: React.FC<{
  text: string;
  f: number;
  a: number;
  y: number;
  size: number;
  italic?: boolean;
  color?: string;
  font?: string;
}> = ({ text, f, a, y, size, italic, color = "#fffaf0", font = SERIF }) => {
  const o = smooth(lerp(f, a, a + 24));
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
        opacity: o,
        transform: `translateY(${(1 - o) * 16}px)`,
        textShadow: "0 4px 30px rgba(10,10,30,0.6)",
        filter: `blur(${(1 - o) * 6}px)`,
      }}
    >
      {text}
    </div>
  );
};

export const P18Night: React.FC<S> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam
        keys={[
          { f: 0, x: 1150, y: 700, s: 4.5 },
          { f: 50, x: 1100, y: 640, s: 1.5 },
          { f: dur, x: 960, y: 560, s: 1.02 },
        ]}
        jitter={0.5}
      >
        <Valley frame={f + 1300} tod={3} camX={-40} glow={1} />
        <Fireflies frame={f + 50} n={36} area={[0, 560, 1920, 1080]} />
      </Cam>
      <Title text="CubanBot." f={f} a={56} y={240} size={170} italic />
      <Title
        text="Tu equipo, de sol a sol."
        f={f}
        a={86}
        y={450}
        size={48}
        font={INTER}
      />
      <Title
        text="Próximamente"
        f={f}
        a={118}
        y={540}
        size={42}
        italic
        color="#ffe3a0"
      />
    </AbsoluteFill>
  );
};
