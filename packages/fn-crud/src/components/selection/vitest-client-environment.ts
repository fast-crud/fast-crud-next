import type { Environment } from "vitest/environments";

export default {
  name: "vue-client-renderer",
  viteEnvironment: "client",
  setup: () => ({ teardown() {} }),
} satisfies Environment;
