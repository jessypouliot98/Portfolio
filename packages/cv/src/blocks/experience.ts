import { defineBlock } from "./descriptor";

export const experience = defineBlock("experience", "Lead with relevant outcomes within each role.", 3, 3, 140, {"purpose": "Show work outcomes", "whenToUse": "A role provides direct evidence", "whenToAvoid": "The role only duplicates stronger examples", "tone": "Concrete and factual", "examples": {"good": "Documented setup for new developers.", "bad": "Revolutionized the business."}});
