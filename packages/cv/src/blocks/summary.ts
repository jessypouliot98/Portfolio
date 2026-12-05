import { defineBlock } from "./descriptor";

export const summary = defineBlock("summary", "Introduce the strongest supported match in one sentence.", 1, 1, 190, {"purpose": "Position the candidate for this role", "whenToUse": "Several facts support one clear match", "whenToAvoid": "The introduction would repeat the role title", "tone": "Concrete and factual", "examples": {"good": "Builds onboarding tools for mobile teams.", "bad": "Visionary industry leader."}});
