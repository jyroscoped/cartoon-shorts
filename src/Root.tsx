import React from "react";
import { Composition } from "remotion";
import { LibertycutShort, LIBERTYCUT_FRAMES } from "./videos/libertycut/Libertycut";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaShort, VASA_FRAMES } from "./videos/vasa/Vasa";
import { FranklinShort, FRANKLIN_FRAMES } from "./videos/franklin/Franklin";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="LibertycutShort" component={LibertycutShort} durationInFrames={LIBERTYCUT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FranklinShort" component={FranklinShort} durationInFrames={FRANKLIN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="VasaShort" component={VasaShort} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
