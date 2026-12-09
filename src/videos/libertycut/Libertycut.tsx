// libertycut: the 30-second cut of liberty. The renderer, post chain and look are the shared engine
// (src/engine/Short.tsx); the world, sets, cast and fx are liberty's, and the cut plays chosen spans of the full film's
// timeline (story.ts WARP): every per-frame call gets the full film's frame for the cut's frame.
import * as THREE from "three";
import { makeShort } from "../../engine/Short";
import { World, loadKit } from "./world";
import * as S from "./story";

class CutWorld extends World {
  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) { return super.update(id, S.warp(f), cam, scene); }
}
const story = {
  ...S,
  layersAt: (f: number) => S.layersAt(S.warp(f)),
  dofAt: (f: number) => {
    const d = S.dofAt(S.warp(f));
    const focus = d.focus;
    return { cInf: d.cInf, focus: focus ? (g: number) => focus(S.warp(g)) : undefined };
  },
};

export const LIBERTYCUT_FRAMES = S.TOTAL;
export const LibertycutShort = makeShort({ name: "libertycut", World: CutWorld, loadKit, story });
