import { watch } from "vue";
import { theme as antTheme } from "ant-design-vue";
import { applyFnThemeTokens } from "../index";
import { mapAntdvThemeToFnTokens } from "./antdv";

export function useAntdvTheme(): void {
  const { token } = antTheme.useToken();
  if (typeof document !== "undefined") {
    watch(
      () => mapAntdvThemeToFnTokens(token.value),
      (value) => applyFnThemeTokens(value),
      { immediate: true },
    );
  }
}
