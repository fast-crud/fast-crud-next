import type { FnTablePageQuery } from "@fast-crud/fast-crud-next";
import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  ownerId: (index % 8) + 1,
  reviewerId: ((index + 3) % 8) + 1,
  reviewerIds: [((index + 3) % 8) + 1, ((index + 4) % 8) + 1],
}));

const name = "FnAdminDemoComponentTableSelect";
const owners = Array.from({ length: 8 }, (_, index) => ({ id: index + 1, name: `负责人 ${index + 1}` }));

export default [
  ...mockUtil.buildMock({ name, idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list }),
  {
    path: "/mock/" + name + "/owners/page",
    handle: ({ body }: { body: FnTablePageQuery }) => {
      const { offset, limit } = body.page;
      return { code: 0, message: "success", data: { records: owners.slice(offset, offset + limit), total: owners.length } };
    },
  },
  {
    path: "/mock/" + name + "/owners/byIds",
    handle: ({ body }: { body: { ids: (string | number)[] } }) => {
      const ids = new Set(body.ids.map(String));
      return { code: 0, message: "success", data: owners.filter((owner) => ids.has(String(owner.id))) };
    },
  },
];
