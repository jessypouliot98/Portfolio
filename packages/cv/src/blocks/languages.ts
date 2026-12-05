import { defineBlock } from "./descriptor";

export const languages = defineBlock("languages", "Use only documented proficiency levels.", 3, 1, 60, {"purpose": "State supported language proficiency", "whenToUse": "Language ability helps meet a requirement", "whenToAvoid": "The proficiency level is unknown", "tone": "Concrete and factual", "examples": {"good": "French — professional working proficiency.", "bad": "Native fluency in every language."}});
