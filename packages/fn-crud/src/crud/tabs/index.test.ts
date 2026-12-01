import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { parse } from "@vue/compiler-sfc";
import { expect, it } from "vitest";

it("Tabs 选中下划线和文字使用过渡", async () => {
  const filename = fileURLToPath(new URL("./index.vue", import.meta.url));
  const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
  const { css } = await createRequire(import.meta.url)("less").render(descriptor.styles[0].content);

  expect(css).toMatch(/\.fn-tabs-item \{[\s\S]*transition: color 140ms ease;/);
  expect(css).toMatch(/\.fn-tabs-item::after \{[\s\S]*opacity: 0;[\s\S]*transform: scaleX\(0\);/);
  expect(css).toMatch(/\.fn-tabs-item\.active::after \{[\s\S]*opacity: 1;[\s\S]*transform: scaleX\(1\);/);
  expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*transition: none;/);
});
