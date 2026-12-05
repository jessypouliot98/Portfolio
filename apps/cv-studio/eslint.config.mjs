import { config } from "@repo/config-eslint/react-internal";

/** @type {import("eslint").Linter.Config} */
export default [{ ignores: [".next/**", "next-env.d.ts"] }, ...config];