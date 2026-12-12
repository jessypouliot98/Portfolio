import { defineBlock } from "./descriptor";

export const education = defineBlock("education", "Include relevant credentials using canonical labels.", 2, 1, 100, {"purpose": "Identify relevant education", "whenToUse": "A credential supports the posting", "whenToAvoid": "Coursework would crowd out stronger evidence", "tone": "Concrete and factual", "examples": {"good": "Diploma in software development.", "bad": "Equivalent to a doctorate."}});
