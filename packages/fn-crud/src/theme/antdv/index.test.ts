import { expect, it } from "vitest";
import * as antThemeAdapter from "./index";

it("只公开 Ant Design Vue 主题适配器", () => {
  expect(antThemeAdapter).toHaveProperty("useAntdvTheme");
  expect(antThemeAdapter).not.toHaveProperty("useFnAntdvUi");
});
