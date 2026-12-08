import React from "react";
import {
  AbsoluteFill,
  Audio,
  getStaticFiles,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SfxLayer } from "../SfxLayer";
import { PaperGrain } from "./landscape";
import {
  P1Sky,
  P2Wide,
  P3Palms,
  P4ToWindow,
  P5Sleep,
  P6Eyes,
  P7Hop,
  P8Screen,
  P9Field,
  P10FlyOver,
  P11Lupa,
  P12Byte,
  P13Pulso,
  P14Wind,
  P15Timelapse,
  P16Return,
  P17Done,
  P18Night,
} from "./shots2";

type Fx = "cut" | "fade" | "whip" | "flash";
/** [plano, duración, entrada, salida] — se encadenan uno tras otro. */
const LIST: [React.FC<{ dur: number }>, number, Fx, Fx][] = [
  [P1Sky, 66, "fade", "cut"],
  [P2Wide, 90, "cut", "cut"],
  [P3Palms, 48, "cut", "cut"],
  [P4ToWindow, 66, "cut", "cut"],
  [P5Sleep, 66, "cut", "cut"],
  [P6Eyes, 36, "cut", "cut"],
  [P7Hop, 72, "cut", "cut"],
  [P8Screen, 48, "cut", "whip"],
  [P9Field, 90, "whip", "cut"],
  [P10FlyOver, 48, "cut", "whip"],
  [P11Lupa, 54, "whip", "cut"],
  [P12Byte, 54, "cut", "cut"],
  [P13Pulso, 48, "cut", "cut"],
  [P14Wind, 54, "cut", "cut"],
  [P15Timelapse, 102, "flash", "cut"],
  [P16Return, 90, "fade", "cut"],
  [P17Done, 90, "cut", "flash"],
  [P18Night, 168, "flash", "cut"],
];

export const SHOTS_PRO = (() => {
  let t = 0;
  return LIST.map(([C, dur, fin, fout]) => {
    const s = { C, from: t, dur, fin, fout };
    t += dur;
    return s;
  });
})();
export const PRO_TOTAL = SHOTS_PRO.reduce((a, s) => a + s.dur, 0);

const Shot: React.FC<{
  dur: number;
  fin: Fx;
  fout: Fx;
  children: React.ReactNode;
}> = ({ dur, fin, fout, children }) => {
  const f = useCurrentFrame();
  const c = {
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const,
  };
  let tx = 0;
  let blur = 0;
  let op = 1;
  if (fin === "whip") {
    const p = interpolate(f, [0, 7], [1, 0], c);
    tx += p * p * 1200;
    blur += p * 40;
  }
  if (fout === "whip") {
    const p = interpolate(f, [dur - 7, dur], [0, 1], c);
    tx -= p * p * 1200;
    blur += p * 40;
  }
  if (fin === "fade") op = interpolate(f, [0, 14], [0, 1], c);
  const flashIn = fin === "flash" ? interpolate(f, [0, 10], [0.9, 0], c) : 0;
  const flashOut =
    fout === "flash" ? interpolate(f, [dur - 6, dur], [0, 0.9], c) : 0;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill
        style={{
          transform: `translateX(${tx}px)`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {flashIn + flashOut > 0 ? (
        <AbsoluteFill
          style={{ backgroundColor: "#fff3dc", opacity: flashIn + flashOut }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Bandas de cine (2.18:1) que entran al principio. */
const Letterbox: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 24], [0, 96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: h,
          backgroundColor: "#0b0b0e",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: h,
          backgroundColor: "#0b0b0e",
        }}
      />
    </AbsoluteFill>
  );
};

export const CubanBotGhibliPro: React.FC = () => {
  const has = new Set(getStaticFiles().map((x) => x.name));
  const cues = SHOTS_PRO.filter(
    (s) => s.fin === "whip" || s.fin === "flash",
  ).map((s) => ({
    frame: Math.max(0, s.from - 6),
    name: "whoosh",
    volume: 0.22,
  }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3e2c4" }}>
      {has.has("ghibli/musica_pro.mp3") ? (
        <Audio
          src={staticFile("ghibli/musica_pro.mp3")}
          volume={(fr) =>
            interpolate(
              fr,
              [0, 20, PRO_TOTAL - 45, PRO_TOTAL],
              [0, 0.9, 0.9, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      ) : null}
      <SfxLayer cues={cues} roleOf={{}} prefix="v2" gain={1} />
      {SHOTS_PRO.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur}>
          <Shot dur={s.dur} fin={s.fin} fout={s.fout}>
            <s.C dur={s.dur} />
          </Shot>
        </Sequence>
      ))}
      <PaperGrain />
      <Letterbox />
    </AbsoluteFill>
  );
};
