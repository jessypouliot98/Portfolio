import { defineBlock } from "./descriptor";

export const projects = defineBlock("projects", "Include side projects when they demonstrate relevant skills.", 2, 2, 130, {"purpose": "Show relevant independent work", "whenToUse": "A project reinforces a requirement or fills spare space", "whenToAvoid": "It displaces more relevant work", "tone": "Concrete and factual", "examples": {"good": "Built a keyboard-accessible event calendar.", "bad": "Passionate about side projects."}});
