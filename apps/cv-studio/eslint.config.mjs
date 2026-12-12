import { nextJsConfig } from "@repo/config-eslint/next-js";

/** @type {import("eslint").Linter.Config} */
export default [{ ignores: [".next/**", "next-env.d.ts"] }, ...nextJsConfig];