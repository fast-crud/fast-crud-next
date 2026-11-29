import js from "@eslint/js";
import { withVueTs, vueTsConfigs } from "@vue/eslint-config-typescript";
import { globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import vue from "eslint-plugin-vue";
import globals from "globals";

export default withVueTs(
  { scriptLangs: ["ts", "tsx"] },
  globalIgnores(["**/dist/", "**/dist-ssr/", "**/coverage/", "**/.history/", "**/*.test.tsx", "**/*.test.ts"]),
  { files: ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}"] },
  js.configs.recommended,
  vue.configs["flat/recommended"],
  vueTsConfigs.recommended,
  {
    files: ["**/*.{ts,mts,cts,tsx,vue}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "vue/require-default-prop": "off",
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["src/views/**/*.vue"],
    rules: { "vue/multi-word-component-names": "off" },
  },
  {
    files: ["src/**/*.{js,jsx,ts,tsx,vue}"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["scripts/**/*.{js,mjs,cjs}", "**/*.config.{js,mjs,cjs,ts,mts,cts}"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx,vue}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: "MemberExpression[property.name='$attrs'], MemberExpression[property.value='$attrs']", message: "请使用 useAttrs() 获取透传属性。" },
      ],
    },
  },
  {
    files: ["**/*.vue"],
    rules: {
      "vue/no-restricted-syntax": ["error", { selector: "Identifier[name='$attrs']", message: "请使用 useAttrs() 获取透传属性。" }],
    },
  },
  prettier,
);
