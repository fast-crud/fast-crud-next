import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parse } from "@vue/compiler-sfc";
import { expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import FnSwitch from "./fn-switch.vue";

it("FnSwitch 在允许动效时双向滑动，按下时轻微缩小滑块", async () => {
  const source = readFileSync(new URL("./fn-switch.vue", import.meta.url), "utf8");
  const { descriptor } = parse(source);
  const { css } = await createRequire(import.meta.url)("less").render(descriptor.styles[0].content);

  expect(css).toMatch(/\.fn-switch::before \{[^}]*inset-inline-start: 3px;/);
  expect(css).toMatch(/\.fn-switch\[aria-checked="true"\]::before \{[^}]*inset-inline-start: calc\(100% - 19px\);/);
  expect(css).toMatch(/\.fn-switch \.fn-switch-label \{[^}]*padding-inline: 24px 9px;/);
  expect(css).toMatch(/\.fn-switch\[aria-checked="true"\] \.fn-switch-label \{[^}]*padding-inline: 9px 24px;/);
  expect(css).toMatch(/\.fn-switch--with-label \{[^}]*inline-size: max-content;[^}]*min-inline-size: 44px;/);
  expect(css).toMatch(/\.fn-switch-label \{[^}]*font-size: calc\(var\(--fn-table-font-size, var\(--fn-crud-font-size, 14px\)\) - 2px\);/);
  expect(css).toMatch(/\.fn-switch\[aria-checked="true"\]::before \{[^}]*inset-inline-start: calc\(100% - 19px\);/);
  expect(css).toMatch(/prefers-reduced-motion: no-preference[\s\S]*?\.fn-switch \.fn-switch-label \{[^}]*transition: padding 200ms ease-in-out;/);
  expect(css).toMatch(
    /prefers-reduced-motion: no-preference[\s\S]*?transition: inset-inline-start[^;]*scale[^;]*;[\s\S]*?\.fn-switch:active:not\(:disabled\)::before \{[^}]*scale: 0\.9;/,
  );
});

it("FnSwitch 根据选中状态显示对应的短标签", async () => {
  const checked = await renderToString(createSSRApp(FnSwitch, { modelValue: true, label: "状态", checkedLabel: "开", uncheckedLabel: "关" }));
  const unchecked = await renderToString(createSSRApp(FnSwitch, { modelValue: false, label: "状态", checkedLabel: "开", uncheckedLabel: "关" }));

  expect(checked).toContain(">开</span>");
  expect(checked).toContain('aria-checked="true"');
  expect(unchecked).toContain(">关</span>");
  expect(unchecked).toContain('aria-checked="false"');
});
