import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  enabled: index % 2 === 0,
  switchValue: index % 3 === 0,
}));

export default mockUtil.buildMock({ name: "FnAdminDemoComponentSwitch", idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list });
