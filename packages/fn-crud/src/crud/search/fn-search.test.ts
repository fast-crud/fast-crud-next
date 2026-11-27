import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { parse } from "@vue/compiler-sfc";
import { expect, it } from "vitest";

const filename = fileURLToPath(new URL("./fn-search.vue", import.meta.url));
const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
const require = createRequire(import.meta.url);

it("FnSearch 使用 CSS 为下拉框提供 100px 默认宽度", async () => {
  const { css } = await require("less").render(descriptor.styles[0].content);

  expect(css).toContain("--fn-select-width: 100px;");
});

it("FnSelect 自身读取上下文默认宽度并在表单中填满控件", async () => {
  const selectFilename = fileURLToPath(new URL("../../components/selection/fn-select.vue", import.meta.url));
  const formFilename = fileURLToPath(new URL("../../components/form/fn-form.vue", import.meta.url));
  const select = parse(readFileSync(selectFilename, "utf8"), { filename: selectFilename });
  const form = parse(readFileSync(formFilename, "utf8"), { filename: formFilename });
  const selectCSS = await require("less").render(select.descriptor.styles[0].content);
  const formCSS = await require("less").render(form.descriptor.styles[0].content);

  expect(selectCSS.css).toMatch(/width: var\(--fn-select-width, 100%\);/);
  expect(formCSS.css).toContain("--fn-select-width: 100%;");
});
