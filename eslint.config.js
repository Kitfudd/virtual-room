import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "build/",
    ".react-router/",
    "public/models/",
    "coverage/",
    "playwright-report/",
    "test-results/",
    "blob-report/",
  ]),

  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // Plain JavaScript files (such as this config) aren't in tsconfig.json.
  {
    files: ["**/*.js"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },

  {
    files: ["app/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["e2e/**/*.ts", "*.config.ts"],
    languageOptions: { globals: globals.node },
  },

  // Only app/scene/ and app/shaders/ may import three.js or React Three Fiber,
  // so three.js stays out of the content pages' bundles (docs/architecture.md).
  {
    ignores: ["app/scene/**", "app/shaders/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["three", "three/*", "@react-three/*"],
              message:
                "Only app/scene/ and app/shaders/ may import three.js or React Three Fiber; reach them through React.lazy.",
            },
          ],
        },
      ],
    },
  },

  // Last, to turn off rules that conflict with Prettier.
  prettier,
]);
