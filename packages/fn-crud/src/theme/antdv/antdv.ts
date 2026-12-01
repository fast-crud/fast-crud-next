import type { FnThemeTokenName, FnThemeTokens } from "../types";

type AntdvThemeTokens = Partial<
  Record<FnThemeTokenName | "colorTextBase" | "colorBgSpotlight" | "colorTextLightSolid" | "fontSizeSM" | "borderRadiusSM" | "borderRadiusLG", string | number>
>;

const truthyMappings = [
  ["colorPrimary", "colorPrimary"],
  ["colorText", "colorText"],
  ["colorTextBase", "colorText"],
  ["colorTextSecondary", "colorTextSecondary"],
  ["colorTextTertiary", "colorTextTertiary"],
  ["colorTextQuaternary", "colorTextQuaternary"],
  ["colorBgBase", "colorBgBase"],
  ["colorBgContainer", "colorBgContainer"],
  ["colorBgElevated", "colorBgElevated"],
  ["colorBgSpotlight", "tooltipBg"],
  ["colorTextLightSolid", "tooltipText"],
  ["colorFillAlter", "colorFillAlter"],
  ["colorFillSecondary", "colorFillSecondary"],
  ["colorBorder", "colorBorder"],
  ["colorBorderSecondary", "colorBorderSecondary"],
  ["colorError", "colorError"],
  ["colorSuccess", "colorSuccess"],
  ["colorWarning", "colorWarning"],
  ["fontSizeSM", "tagFontSize"],
  ["controlHeight", "controlHeight"],
] as const satisfies ReadonlyArray<readonly [keyof AntdvThemeTokens, FnThemeTokenName]>;

// Presence checks preserve explicit zero values for radii and semantic tokens.
const definedMappings = [
  ["borderRadiusSM", "checkboxBorderRadius"],
  ["borderRadiusSM", "tagBorderRadius"],
  ["borderRadiusSM", "feedbackCloseBorderRadius"],
  ["borderRadiusLG", "feedbackBorderRadius"],
  ["colorInfo", "colorInfo"],
  ["colorSuccessBg", "colorSuccessBg"],
  ["colorSuccessBorder", "colorSuccessBorder"],
  ["colorWarningBg", "colorWarningBg"],
  ["colorWarningBorder", "colorWarningBorder"],
  ["colorErrorBg", "colorErrorBg"],
  ["colorErrorBorder", "colorErrorBorder"],
  ["colorInfoBg", "colorInfoBg"],
  ["colorInfoBorder", "colorInfoBorder"],
  ["borderRadius", "borderRadius"],
] as const satisfies ReadonlyArray<readonly [keyof AntdvThemeTokens, FnThemeTokenName]>;

export function mapAntdvThemeToFnTokens(tokens: AntdvThemeTokens): FnThemeTokens {
  const fnTokens: FnThemeTokens = {};
  for (const [source, target] of truthyMappings) {
    const value = tokens[source];
    if (value) fnTokens[target] = value;
  }

  for (const [source, target] of definedMappings) {
    const value = tokens[source];
    if (value !== undefined) fnTokens[target] = value;
  }

  return fnTokens;
}
