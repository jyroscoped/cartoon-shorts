// niagara: the renderer, post chain and look are the shared engine (src/engine/Short.tsx); this short is its story,
// world, sets, cast and fx.
import { makeShort } from "../../engine/Short";
import { World, loadKit } from "./world";
import * as story from "./story";

export const NIAGARA_FRAMES = story.TOTAL;
export const NiagaraShort = makeShort({ name: "niagara", World, loadKit, story });
