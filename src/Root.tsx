import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaShort, VASA_FRAMES } from "./videos/vasa/Vasa";
import { DragonsShort, DRAGONS_FRAMES } from "./videos/dragons/Dragons";
import { AuroraShort, AURORA_FRAMES } from "./videos/aurora/Aurora";
import { MicrowaveShort, MICROWAVE_FRAMES } from "./videos/microwave/Microwave";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="VasaShort" component={VasaShort} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DragonsShort" component={DragonsShort} durationInFrames={DRAGONS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="AuroraShort" component={AuroraShort} durationInFrames={AURORA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="MicrowaveShort" component={MicrowaveShort} durationInFrames={MICROWAVE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
