import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  buttonText: "查看",
  linkText: "打开链接",
}));

export default mockUtil.buildMock({ name: "FnAdminDemoComponentButton", idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list });
