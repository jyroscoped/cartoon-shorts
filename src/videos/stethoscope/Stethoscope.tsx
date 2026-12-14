// stethoscope: the renderer, post chain and look are the shared engine (src/engine/Short.tsx); this short is its story,
// world, sets, cast and fx.
import { makeShort } from "../../engine/Short";
import { World, loadKit } from "./world";
import * as story from "./story";

export const STETHOSCOPE_FRAMES = story.TOTAL;
export const StethoscopeShort = makeShort({ name: "stethoscope", World, loadKit, story });
