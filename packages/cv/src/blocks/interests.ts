import { defineBlock } from "./descriptor";

export const interests = defineBlock("interests", "Include personal interests only when relevant and space permits.", 2, 1, 75, {"purpose": "Add relevant personal context", "whenToUse": "An interest reinforces a requirement or fills spare space", "whenToAvoid": "It displaces a requirement-backed claim", "tone": "Concrete and factual", "examples": {"good": "Maintains local hiking trail maps.", "bad": "Enjoys success."}});
