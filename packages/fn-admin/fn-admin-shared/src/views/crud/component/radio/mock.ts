import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  scope: ["测试", "预发布", "生产"][index % 3],
  enabled: index % 2 === 0,
  scopeDisabled: "测试",
}));

export default mockUtil.buildMock({ name: "FnAdminDemoComponentRadio", idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list });
