import { expect, it } from "vitest";
import { request, rows } from "./api";

it("组件示例请求支持批量删除并按字符串键删除选中记录", async () => {
  const selectedIds = [rows[0].id, rows[1].id];

  expect(request.batchDelRequest).toBeTypeOf("function");
  await request.batchDelRequest!(selectedIds.map(String));

  expect(rows.some(row => selectedIds.includes(row.id))).toBe(false);
});
