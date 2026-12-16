import tsParser from "@typescript-eslint/parser";
import prettierConfig from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";

export default [
  {
    ignores: [
      "dist/",
      ".astro/",
      "node_modules/",
      "test-results/",
      "playwright-report/",
      "storybook-static/",
      "lib/api/schema/",
    ],
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: [
      "lib/api/**",
      // uploadAssets sends multipart, which the typed client does not cover.
      "lib/assets/api.ts",
      // These two use the addresses as a link and a trace pattern, not a fetch.
      "components/organism/Login.tsx",
      "lib/faro.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/lib/api-base",
              importNames: ["RUST_API", "API_AUTH_URL"],
              message: "Call the backend through the typed client in lib/api/.",
            },
          ],
        },
      ],
    },
  },
  prettierConfig,
  {
    plugins: { prettier: prettierPlugin },
    rules: {
      "prettier/prettier": ["error", { endOfLine: "lf" }],
    },
  },
];
