import { expect, it } from "vitest";
import "../../../mock";
import { createCrudApi } from "../../../service/crud-api";

const query = { page: { offset: 0, limit: 55 }, query: {} };

it.each(["Text", "Button", "Select", "Radio", "Checkbox", "Switch", "TableSelect"])("%s 示例通过 mock 接口批量删除选中记录", async (name) => {
  const request = createCrudApi<{ id: number }>(`FnAdminDemoComponent${name}`);
  const before = await request.pageRequest(query);
  expect(before.total).toBe(55);
  const filtered = await request.pageRequest({ ...query, query: { name: " 示例 55 " } });
  expect(filtered.records.map((row) => row.id)).toEqual([55]);
  const ids = before.records.slice(0, 2).map((row) => String(row.id));

  await request.batchDelRequest(ids);

  const after = await request.pageRequest(query);
  expect(after.total).toBe(53);
  expect(after.records.map((row) => row.id)).toEqual(before.records.slice(2).map((row) => row.id));
});

it("表格选择通过 mock 接口分页并回显负责人", async () => {
  const request = createCrudApi("FnAdminDemoComponentTableSelect");
  const records = await request.pageRequest({ ...query, page: { offset: 0, limit: 1 } });
  expect(records.records[0].reviewerId).toHaveLength(2);
  expect(new Set(records.records[0].reviewerId).size).toBe(2);
  const result = await request.custom("owners/page", { ...query, page: { offset: 1, limit: 1 } });
  expect(result).toEqual({ total: 8, records: [{ id: 2, name: "负责人 2" }] });
  const owners = await request.custom("owners/page", { ...query, page: { offset: 0, limit: 8 } });
  expect(owners.records).toHaveLength(8);
  expect(await request.custom("owners/byIds", { ids: ["2"] })).toEqual(result.records);
  expect(await request.custom("owners/byIds", { ids: ["2", "3"] })).toEqual([
    { id: 2, name: "负责人 2" },
    { id: 3, name: "负责人 3" },
  ]);
});
