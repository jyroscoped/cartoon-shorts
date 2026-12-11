import React from "react";
import { Composition } from "remotion";
import { NiagaracutShort, NIAGARACUT_FRAMES } from "./videos/niagaracut/Niagaracut";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaShort, VASA_FRAMES } from "./videos/vasa/Vasa";
import { FranklinShort, FRANKLIN_FRAMES } from "./videos/franklin/Franklin";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="NiagaracutShort" component={NiagaracutShort} durationInFrames={NIAGARACUT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FranklinShort" component={FranklinShort} durationInFrames={FRANKLIN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="VasaShort" component={VasaShort} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
