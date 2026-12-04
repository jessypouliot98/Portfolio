import { defineBlock } from "./descriptor";

export const skills = defineBlock("skills", "Include skills supported by cited work.", 8, 1, 40, {"purpose": "Identify evidenced technical skills", "whenToUse": "A tool or practice appears in the evidence", "whenToAvoid": "The skill is inferred from a related technology", "tone": "Concrete and factual", "examples": {"good": "TypeScript", "bad": "Expert in all web frameworks."}});
