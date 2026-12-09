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
    ".wrangler/",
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
    files: ["e2e/**/*.ts", "tools/**/*.ts", "*.config.ts"],
    languageOptions: { globals: globals.node },
  },

  // Only app/scene/ and app/shaders/ may load three.js or React Three Fiber
  // Other code reaches those folders only through React.lazy so three.js stays out of the content pages' bundles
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
            {
              // A relative or ~/ path into a scene/ or shaders/ folder
              regex: "^(?:~|\\.{1,2})/(?:.+/)?(?:scene|shaders)(?:/|$)",
              message:
                "Load app/scene/ and app/shaders/ only through React.lazy(() => import(...)), never with a static import.",
            },
          ],
        },
      ],
      // no-restricted-imports doesn't see import() expressions
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportExpression[source.value=/^(?:three(?:\\/|$)|@react-three\\/)/]",
          message:
            "Only app/scene/ and app/shaders/ may import three.js or React Three Fiber, including with import().",
        },
      ],
    },
  },

  // Last, to turn off rules that conflict with Prettier.
  prettier,
]);
