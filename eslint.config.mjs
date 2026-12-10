import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import vuePlugin from "eslint-plugin-vue";
import sonarjs from "eslint-plugin-sonarjs";
import vueParser from "vue-eslint-parser";
import tseslint from "typescript-eslint";

const commonFiles = ["**/*.{js,jsx,mjs,cjs,ts,tsx,vue}"];
const jsFiles = ["**/*.{js,jsx,mjs,cjs}"];
const tsFiles = ["**/*.{ts,tsx,vue}"];

const unusedVarsOptions = {
  args: "all",
  argsIgnorePattern: "^_",
  varsIgnorePattern: "^_",
  caughtErrors: "all",
  caughtErrorsIgnorePattern: "^_",
  ignoreRestSiblings: true,
};

const codeQualityRules = {
  complexity: ["error", 10],
  "max-depth": ["error", 3],
  "max-nested-callbacks": ["error", 3],
  "max-params": ["error", 4],
  "max-statements": ["error", 25],
  "max-lines-per-function": [
    "error",
    {
      max: 100,
      skipBlankLines: true,
      skipComments: true,
      IIFEs: true,
    },
  ],
  "max-lines": [
    "error",
    {
      max: 800,
      skipBlankLines: true,
      skipComments: true,
    },
  ],
  "no-debugger": "error",
  "no-eval": "error",
  "no-implied-eval": "error",
  "no-new-func": "error",
  "no-nested-ternary": "error",
  "no-else-return": "error",
  "no-lonely-if": "error",
  "no-constant-binary-expression": "error",
  "no-duplicate-imports": "error",
  "no-duplicate-case": "error",
  "no-fallthrough": "error",
  "no-self-compare": "error",
  "no-unsafe-finally": "error",
  "no-async-promise-executor": "error",
  "no-promise-executor-return": "error",
  "no-useless-catch": "error",
  "no-useless-return": "error",
  "no-useless-concat": "error",
  "no-useless-rename": "error",
  "no-unneeded-ternary": "error",
  "no-unreachable": "error",
  "no-constant-condition": "error",
  eqeqeq: ["error", "always"],
  curly: ["error", "all"],
  "no-console": ["warn", { allow: ["warn", "error"] }],
  "no-implicit-coercion": "error",
  "no-multi-assign": "error",
  "no-sequences": "error",
  "no-lone-blocks": "error",
  "no-return-assign": "error",
  "no-continue": "warn",
  "no-labels": "error",
  "no-bitwise": "error",
  "object-shorthand": ["error", "always"],
  "prefer-template": "error",
  "dot-notation": "error",
  yoda: ["error", "never"],
};

export default defineConfig([
  globalIgnores([
    "**/seed.ts",
    "**/*.spec.ts",
    "eslint.config.mjs",
    "**/*.vue.js",
    "**/*.vue.ts",
    "**/*.vue.mjs",
    "**/*.store.js",
    "**/node_modules/**",
    "**/.next/**",
    "**/.nuxt/**",
    "**/.svelte-kit/**",
    "**/.wrangler/**",
    "**/out/**",
    "**/build/**",
    "**/dist/**",
    "**/coverage/**",
    "**/.turbo/**",
    "**/drizzle/migrations/**",
    "**/generated/**",
  ]),

  {
    files: jsFiles,
    extends: [js.configs.recommended],
    rules: {
      ...codeQualityRules,
      "no-unused-vars": ["error", unusedVarsOptions],
    },
  },

  {
    files: tsFiles,
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      vue: vuePlugin,
    },
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".vue"],
      },
    },
    extends: [tseslint.configs.recommended],
    rules: {
      ...codeQualityRules,
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["error", unusedVarsOptions],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
          allowHigherOrderFunctions: true,
        },
      ],
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "as", objectLiteralTypeAssertions: "never" },
      ],
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": "allow-with-description",
          "ts-ignore": true,
          "ts-nocheck": true,
          minimumDescriptionLength: 10,
        },
      ],
    },
  },

  {
    files: ["apps/**/*.{ts,tsx,vue}", "packages/**/*.ts"],
    ignores: [
      "**/*.config.ts",
      "**/*.config.mts",
      "**/*.config.cts",
      "**/*.d.ts",
    ],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".vue"],
        projectService: true,
      },
    },
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/only-throw-error": "error",
      "@typescript-eslint/no-unnecessary-condition": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/no-unnecessary-boolean-literal-compare": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-indexed-object-style": ["error", "record"],
      "@typescript-eslint/consistent-generic-constructors": [
        "error",
        "constructor",
      ],
      "@typescript-eslint/no-confusing-void-expression": "error",
      "@typescript-eslint/no-unnecessary-type-parameters": "error",
      "@typescript-eslint/prefer-nullish-coalescing": "error",
      "@typescript-eslint/prefer-optional-chain": "error",
      "@typescript-eslint/return-await": ["error", "in-try-catch"],
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": "allow-with-description",
          "ts-ignore": true,
          "ts-nocheck": true,
          minimumDescriptionLength: 10,
        },
      ],
    },
  },

  ...vuePlugin.configs["flat/recommended"],

  {
    files: ["apps/frontend/**/*.{ts,tsx,vue}"],
    languageOptions: {
      globals: {
        document: "readonly",
        window: "readonly",
        HTMLDialogElement: "readonly",
        HTMLFormElement: "readonly",
      },
    },
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "BinaryExpression[operator='==='] > MemberExpression[property.name='status'] > Literal",
          message:
            "Do not compare status with string literals. Use centralized constants instead.",
        },
        {
          selector:
            "BinaryExpression[operator='!=='] > MemberExpression[property.name='status'] > Literal",
          message:
            "Do not compare status with string literals. Use centralized constants instead.",
        },
      ],
    },
  },

  {
    files: ["apps/frontend/**/*.vue"],
    rules: {
      "no-undef": "off",
      "no-unassigned-vars": "off",
      "no-unreachable": "off",
      "max-lines-per-function": "off",
      "max-statements": "off",
    },
  },

  {
    files: commonFiles,
    plugins: { sonarjs },
    rules: {
      "sonarjs/cognitive-complexity": ["error", 10],
      "sonarjs/no-identical-functions": "error",
      "sonarjs/no-collapsible-if": "error",
      "sonarjs/no-redundant-boolean": "error",
      "sonarjs/no-gratuitous-expressions": "error",
      "sonarjs/no-duplicate-string": ["error", { threshold: 3 }],
      "no-warning-comments": [
        "warn",
        { terms: ["TODO", "FIXME", "XXX"], location: "anywhere" },
      ],
      "default-case": "error",
      "default-case-last": "error",
    },
  },

  {
    files: ["apps/backend/src/domains/**/*.routes.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/*.service",
                "**/*.service.*",
                "**/*.repository",
                "**/*.repository.*",
                "**/db/**",
                "**/database/**",
              ],
              message:
                "Routes must use Controllers. Do not access Services, Repositories or Database directly.",
            },
          ],
        },
      ],
    },
  },

  {
    files: ["apps/backend/src/domains/**/*.controller.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/*.routes",
                "**/*.repository",
                "**/*.repository.*",
                "**/db/**",
                "**/database/**",
              ],
              message:
                "Controllers must use Services. Do not access Routes, Repositories or Database directly.",
            },
          ],
        },
      ],
    },
  },

  {
    files: ["apps/backend/src/domains/**/*.service.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/*.routes",
                "**/*.controller",
                "**/db/**",
                "**/database/**",
              ],
              message:
                "Services must use Repositories. Do not access Routes, Controllers or Database directly.",
            },
          ],
        },
      ],
    },
  },

  {
    files: ["apps/backend/src/domains/**/*.repository.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/*.routes", "**/*.controller", "**/*.service"],
              message:
                "Repositories must not depend on Routes, Controllers or Services.",
            },
          ],
        },
      ],
    },
  },

  {
    files: [
      "**/*.test.{js,jsx,ts,tsx,vue}",
      "**/*.spec.{js,jsx,ts,tsx,vue}",
      "**/__tests__/**/*.{js,jsx,ts,tsx,vue}",
      "**/__mocks__/**/*.{js,jsx,ts,tsx,vue}",
    ],
    rules: {
      "max-lines-per-function": "off",
      "max-statements": "off",
      "max-lines": "off",
      "max-depth": "off",
      "max-nested-callbacks": "off",
      "sonarjs/no-duplicate-string": "off",
    },
  },

  {
    files: [
      "*.config.{js,mjs,cjs,ts,mts,cts}",
      "**/*.config.{js,mjs,cjs,ts,mts,cts}",
      "scripts/**/*.{js,mjs,cjs,ts}",
    ],
    rules: {
      "max-lines": "off",
      "max-lines-per-function": "off",
      "max-statements": "off",
    },
  },

  prettier,

  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
]);
