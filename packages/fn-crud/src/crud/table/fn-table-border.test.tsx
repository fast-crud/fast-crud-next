import { expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import FnTable from "./fn-table.vue";

it.each([
  [undefined, false],
  [false, false],
  [true, true],
] as const)("border 为 %s 时启用表头和单元格边框", async (border, enabled) => {
  const html = await renderToString(createSSRApp(() => <FnTable data={[{ id: 1 }]} columns={{ id: { key: "id", title: "ID" } }} border={border} />));

  expect(/<table\b[^>]*class="fn-table-bordered"/.test(html)).toBe(enabled);
  expect(html).toContain("<th");
  expect(html).toContain("<td");
});
