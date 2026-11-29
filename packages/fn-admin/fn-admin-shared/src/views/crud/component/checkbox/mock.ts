import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  tags: index % 2 === 0 ? ["基础"] : ["需要复核"],
  scopeMultiple: index % 2 === 0 ? ["测试", "预发布"] : ["生产"],
}));

export default mockUtil.buildMock({ name: "FnAdminDemoComponentCheckbox", idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list });
