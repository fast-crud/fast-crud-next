import type { FnThemeTokens } from "../types";

interface NaiveCommonTokens {
  primaryColor?: string;
  textColorBase?: string;
  textColor1?: string;
  textColor2?: string;
  textColor3?: string;
  bodyColor?: string;
  cardColor?: string;
  modalColor?: string;
  popoverColor?: string;
  tableColor?: string;
  tableHeaderColor?: string;
  tableColorHover?: string;
  borderColor?: string;
  borderRadius?: string;
  borderRadiusSmall?: string;
  heightMedium?: string;
  errorColor?: string;
  successColor?: string;
  warningColor?: string;
  infoColor?: string;
  fontSizeSmall?: string;
}

interface NaiveDataTableTokens {
  thColor?: string;
  tdColor?: string;
  tdColorHover?: string;
  borderColor?: string;
  thTextColor?: string;
  tdTextColor?: string;
}

export interface NaiveThemeTokens extends NaiveCommonTokens {
  common?: NaiveCommonTokens;
  Tooltip?: { color?: string; textColor?: string };
  DataTable?: NaiveDataTableTokens;
}

export function mapNaiveThemeToFnTokens(theme: NaiveThemeTokens): FnThemeTokens {
  const common = theme.common || theme;
  const dataTable = theme.DataTable || {};
  const tokens: FnThemeTokens = {};

  // Later entries override earlier fallbacks when multiple host tokens share a Fn token.
  const mappings: ReadonlyArray<readonly [string | undefined, keyof FnThemeTokens]> = [
    [common.primaryColor, "colorPrimary"],
    [common.textColor2, "colorTextSecondary"],
    [dataTable.thTextColor, "colorTextSecondary"],
    [common.textColor3, "colorTextTertiary"],
    [common.bodyColor, "colorBgBase"],
    [common.cardColor, "colorBgContainer"],
    [common.tableColor, "colorBgContainer"],
    [dataTable.tdColor, "colorBgContainer"],
    [common.textColor1, "colorText"],
    [common.textColorBase, "colorText"],
    [dataTable.tdTextColor, "colorText"],
    [common.modalColor, "colorBgElevated"],
    [theme.Tooltip?.color, "tooltipBg"],
    [theme.Tooltip?.textColor, "tooltipText"],
    [common.popoverColor, "feedbackBg"],
    [common.tableHeaderColor, "colorFillAlter"],
    [dataTable.thColor, "colorFillAlter"],
    [common.tableColorHover, "colorFillSecondary"],
    [dataTable.tdColorHover, "colorFillSecondary"],
    [common.borderColor, "colorBorder"],
    [dataTable.borderColor, "colorBorder"],
    [common.borderColor, "colorBorderSecondary"],
    [common.errorColor, "colorError"],
    [common.successColor, "colorSuccess"],
    [common.warningColor, "colorWarning"],
    [common.infoColor, "colorInfo"],
    [common.fontSizeSmall, "tagFontSize"],
    [common.borderRadius, "borderRadius"],
    [common.borderRadiusSmall, "checkboxBorderRadius"],
    [common.heightMedium, "controlHeight"],
  ];

  for (const [value, token] of mappings) {
    if (value) tokens[token] = value;
  }

  return tokens;
}
