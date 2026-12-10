// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier/flat");

module.exports = defineConfig([
  expoConfig,
  // Turns off style rules that conflict with Prettier (formatting is Prettier's job).
  prettierConfig,
  {
    // Generated native projects and build output.
    ignores: ["dist/*", "android/*", "ios/*", ".expo/*"],
  },
]);
