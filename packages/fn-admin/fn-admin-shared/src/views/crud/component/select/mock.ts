import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const colorValues = Array.from({ length: 8 }, (_, index) => `value-${index}`);
const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  scopeMultiple: [colorValues[index % colorValues.length], colorValues[(index + 1) % colorValues.length]],
  scopeTags: index % 2 === 0 ? ["测试"] : ["预发布"],
  scopeDisabled: "测试",
}));

export default mockUtil.buildMock({ name: "FnAdminDemoComponentSelect", idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list });
