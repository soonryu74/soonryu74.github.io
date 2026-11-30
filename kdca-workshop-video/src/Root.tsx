import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { FPS, NOTICE, TOTAL } from "./data";
import { Story } from "./story/Story";
import { TOTAL as STORY_TOTAL } from "./story/data";

export const Root: React.FC = () => (
  <>
  <Composition id="Main" component={Main} durationInFrames={TOTAL + NOTICE} fps={FPS} width={1920} height={1080} />
  <Composition id="Story" component={Story} durationInFrames={STORY_TOTAL} fps={FPS} width={1920} height={1080} />
  </>
);
