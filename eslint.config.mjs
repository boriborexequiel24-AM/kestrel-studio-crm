import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Leftovers from the prototype branch, and generated files.
    "prototype/**",
    "lib/database.types.ts",
    // The design-taste kit's runtime for the landing page, copied in as it is (MIT, see its LICENSE.txt).
    "public/assets/**",
    // The design-taste kit's local working files (its Chrome profile, gate state).
    ".taste-skill/**",
  ]),
]);

export default eslintConfig;
