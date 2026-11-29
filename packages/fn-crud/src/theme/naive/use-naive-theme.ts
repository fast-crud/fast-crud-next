import { watch } from "vue";
import { useThemeVars } from "naive-ui";
import { applyFnThemeTokens } from "../index";
import { mapNaiveThemeToFnTokens } from "./naive";

export function useNaiveTheme(): void {
  const tokens = useThemeVars();
  if (typeof document !== "undefined") {
    watch(
      () => mapNaiveThemeToFnTokens(tokens.value),
      (value) => applyFnThemeTokens(value),
      { immediate: true },
    );
  }
}
