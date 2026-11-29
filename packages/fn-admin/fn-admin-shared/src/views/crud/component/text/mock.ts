import mockUtil from "../../../../mock/base";
import type { RowType } from "./index.vue";

const list: Omit<RowType, "id">[] = Array.from({ length: 55 }, (_, index) => ({
  name: `组件示例 ${index + 1}`,
  numberText: index + 10,
  priceText: String((index + 10) * 10),
  searchText: `服务名称 ${index + 1}`,
  longText: `这是一段用于演示文本省略和提示的较长内容 ${index + 1}`,
}));

export default mockUtil.buildMock({ name: "FnAdminDemoComponentText", idGenerator: 0, copyTimes: 1, seedSize: list.length, fuzzyFields: ["name"], list });
