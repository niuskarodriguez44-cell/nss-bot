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
import { PaperGrain } from "./landscape";
import {
  G1Dawn,
  G2Wake,
  G3Field,
  G4aLupa,
  G4bByte,
  G4cPulso,
  G5Dusk,
  G6Night,
} from "./shots";

/** Planos: [componente, inicio, duración, fundido de entrada en frames (0 = corte)]. */
export const SHOTS: [React.FC<{ dur: number }>, number, number, number][] = [
  [G1Dawn, 0, 225, 0],
  [G2Wake, 210, 160, 15],
  [G3Field, 370, 200, 0],
  [G4aLupa, 570, 70, 0],
  [G4bByte, 640, 70, 0],
  [G4cPulso, 710, 80, 0],
  [G5Dusk, 772, 170, 18],
  [G6Night, 920, 200, 22],
];
export const GHIBLI_TOTAL = 1120;

const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({
  frames,
  children,
}) => {
  const f = useCurrentFrame();
  const o = frames
    ? interpolate(f, [0, frames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const CubanBotGhibli: React.FC = () => {
  const has = new Set(getStaticFiles().map((x) => x.name)).has(
    "ghibli/musica.mp3",
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3e2c4" }}>
      {has ? (
        <Audio
          src={staticFile("ghibli/musica.mp3")}
          volume={(fr) =>
            interpolate(
              fr,
              [0, 20, GHIBLI_TOTAL - 45, GHIBLI_TOTAL],
              [0, 0.9, 0.9, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      ) : null}
      {SHOTS.map(([Shot, from, dur, fade], i) => (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <FadeIn frames={fade}>
            <Shot dur={dur} />
          </FadeIn>
        </Sequence>
      ))}
      <PaperGrain />
    </AbsoluteFill>
  );
};
