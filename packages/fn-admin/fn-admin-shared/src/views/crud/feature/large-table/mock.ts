import type { FnTablePageQuery } from "@fast-crud/fast-crud-next";
import type { RowType } from "./index.vue";

export const columnKeys = Array.from({ length: 99 }, (_, index) => `value${index + 1}`);

function getPage(offset: number, limit: number, rowNumber?: string | number) {
  const rowCount = 300;
  const search = String(rowNumber ?? "").trim();
  const id = Number(search);
  const total = search ? Number(Number.isInteger(id) && id >= 1 && id <= rowCount) : rowCount;
  const records: RowType[] = Array.from({ length: Math.max(0, Math.min(limit, total - offset)) }, (_, index) => {
    const rowId = search ? id : offset + index + 1;
    return { ...Object.fromEntries(columnKeys.map((key, column) => [key, `${rowId}-${column + 1}`])), id: rowId };
  });
  return { records, total };
}

export default [
  {
    path: "/mock/FnAdminDemoLargeTable/page",
    method: "get",
    handle({ body }: { body: FnTablePageQuery }) {
      const { page, query } = body;
      return { code: 0, message: "success", data: getPage(page.offset, page.limit, query.id) };
    },
  },
];
