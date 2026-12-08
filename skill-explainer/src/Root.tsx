import React from "react";
import { Composition, Still } from "remotion";
import { SkillExplainer } from "./SkillExplainer";
import { FPS, TOTAL_FRAMES } from "./timeline";
import { AgentPlanner } from "./agent/AgentPlanner";
import { CubanBotGhibliPro, PRO_TOTAL } from "./ghibli/CubanBotGhibliPro";
import { CubanBotGhibli, GHIBLI_TOTAL } from "./ghibli/CubanBotGhibli";
import { CubanBotVertical } from "./vertical/CubanBotVertical";
import { TOTAL as VERT_TOTAL } from "./vertical/theme";
import { CubanBotLaunch } from "./cubanbot/CubanBotLaunch";
import { TOTAL as CUBAN_TOTAL } from "./cubanbot/brand";
import { McpStory } from "./story/McpStory";
import { STORY_TOTAL } from "./story/script";
import { SpriteSheet } from "./story/SpriteSheet";
import { FrameBauhaus, FramePixel, FrameShadow } from "./story/StyleFrames";
import { AGENT_TOTAL } from "./agent/theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SkillExplainer"
        component={SkillExplainer}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={TOTAL_FRAMES}
      />
      <Composition
        id="AgentPlanner"
        component={AgentPlanner}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={AGENT_TOTAL}
      />
      <Composition
        id="CubanBotGhibliPro"
        component={CubanBotGhibliPro}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={PRO_TOTAL}
      />
      <Composition
        id="CubanBotGhibli"
        component={CubanBotGhibli}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={GHIBLI_TOTAL}
      />
      <Composition
        id="CubanBotVertical"
        component={CubanBotVertical}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={VERT_TOTAL}
      />
      <Composition
        id="CubanBotLaunch"
        component={CubanBotLaunch}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={CUBAN_TOTAL}
      />
      <Composition
        id="McpStory"
        component={McpStory}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={STORY_TOTAL}
      />
      <Still
        id="SpriteSheet"
        component={SpriteSheet}
        width={1920}
        height={1080}
      />
      <Still
        id="StyleBauhaus"
        component={FrameBauhaus}
        width={1920}
        height={1080}
      />
      <Still
        id="StylePixel"
        component={FramePixel}
        width={1920}
        height={1080}
      />
      <Still
        id="StyleShadow"
        component={FrameShadow}
        width={1920}
        height={1080}
      />
    </>
  );
};
