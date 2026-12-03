import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaShort, VASA_FRAMES } from "./videos/vasa/Vasa";
import { BalloonShort, BALLOON_FRAMES } from "./videos/balloon/Balloon";
import { BigBenShort, BIGBEN_FRAMES } from "./videos/bigben/BigBen";
import { WhaleShort, WHALE_FRAMES } from "./videos/whale/Whale";
import { PisaShort, PISA_FRAMES } from "./videos/pisa/Pisa";
import { GimliShort, GIMLI_FRAMES } from "./videos/gimli/Gimli";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="VasaShort" component={VasaShort} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BalloonShort" component={BalloonShort} durationInFrames={BALLOON_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BigBenShort" component={BigBenShort} durationInFrames={BIGBEN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="WhaleShort" component={WhaleShort} durationInFrames={WHALE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PisaShort" component={PisaShort} durationInFrames={PISA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GimliShort" component={GimliShort} durationInFrames={GIMLI_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
