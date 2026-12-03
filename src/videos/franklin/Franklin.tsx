// "Can Oil Stop a Storm?" (Franklin's teaspoon of oil): our original 68 s short. The renderer, post chain and look
// are the shared engine (src/engine/Short.tsx); this short is its story, world, sets, cast and fx.
import { makeShort } from "../../engine/Short";
import { World, loadKit } from "./world";
import * as story from "./story";

export const FRANKLIN_FRAMES = story.TOTAL;
export const FranklinShort = makeShort({ name: "franklin", World, loadKit, story });
