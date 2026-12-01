import { afterEach, describe, expect, it, vi } from "vitest";
import { createFnThemeStyle, mapAntdvThemeToFnTokens } from "./index";
import { useElementTheme } from "./element/use-element-theme";
import { mapNaiveThemeToFnTokens } from "./naive/naive";

afterEach(() => vi.unstubAllGlobals());

describe("Fn theme adapters", () => {
  it("enables the Element CSS variable mapping on the document root", () => {
    const dataset: Record<string, string> = {};
    vi.stubGlobal("document", { documentElement: { dataset } });

    useElementTheme();

    expect(dataset.fnTheme).toBe("element");
  });

  it("uses Fn-prefixed AntDV token names as CSS variables", () => {
    const tokens = mapAntdvThemeToFnTokens({ colorPrimary: "#1677ff", colorBgContainer: "#141210", borderRadius: 6 });

    expect(createFnThemeStyle(tokens)).toEqual({
      "--fn-color-primary": "#1677ff",
      "--fn-color-bg-container": "#141210",
      "--fn-border-radius": "6px",
    });
  });

  it("maps AntDV feedback corner radii and info color", () => {
    const tokens = mapAntdvThemeToFnTokens({ borderRadius: 0, borderRadiusLG: 10, borderRadiusSM: 0, colorInfo: "#3366aa" });

    expect(createFnThemeStyle(tokens)).toMatchObject({
      "--fn-border-radius": "0px",
      "--fn-checkbox-border-radius": "0px",
      "--fn-feedback-border-radius": "10px",
      "--fn-feedback-close-border-radius": "0px",
      "--fn-color-info": "#3366aa",
    });
  });

  it("maps host checkbox radii to a dedicated Fn token", () => {
    const antdv = mapAntdvThemeToFnTokens({ borderRadiusSM: 4 });
    expect(createFnThemeStyle(antdv)).toMatchObject({ "--fn-checkbox-border-radius": "4px" });

    const naive = mapNaiveThemeToFnTokens({ common: { borderRadiusSmall: "2px" } });
    expect(createFnThemeStyle(naive)).toMatchObject({ "--fn-checkbox-border-radius": "2px" });
  });

  it("uses dedicated tooltip colors from the host themes", () => {
    const antdv = mapAntdvThemeToFnTokens({ colorBgSpotlight: "#202020", colorTextLightSolid: "#fefefe" });
    expect(createFnThemeStyle(antdv)).toMatchObject({
      "--fn-tooltip-bg": "#202020",
      "--fn-tooltip-text": "#fefefe",
    });

    const naive = mapNaiveThemeToFnTokens({ Tooltip: { color: "#24242a", textColor: "#fafafa" } });
    expect(createFnThemeStyle(naive)).toMatchObject({
      "--fn-tooltip-bg": "#24242a",
      "--fn-tooltip-text": "#fafafa",
    });
  });

  it("maps Naive common and DataTable tokens to Fn table tokens", () => {
    const tokens = mapNaiveThemeToFnTokens({
      common: { primaryColor: "#18a058", bodyColor: "#101010", tableColor: "#181818", textColor1: "#eeeeee", borderColor: "#333333", borderRadius: "8px" },
      DataTable: { thColor: "#222222", tdColorHover: "#292929" },
    });

    expect(tokens).toMatchObject({
      colorPrimary: "#18a058",
      colorBgBase: "#101010",
      colorBgContainer: "#181818",
      colorText: "#eeeeee",
      colorFillAlter: "#222222",
      colorFillSecondary: "#292929",
      colorBorder: "#333333",
      borderRadius: "8px",
    });
  });

  it("prefers Naive DataTable tokens over common fallbacks", () => {
    const tokens = mapNaiveThemeToFnTokens({
      common: {
        textColor1: "#111111",
        textColorBase: "#222222",
        textColor2: "#333333",
        tableColor: "#444444",
        tableHeaderColor: "#555555",
        tableColorHover: "#666666",
        borderColor: "#777777",
      },
      DataTable: {
        tdTextColor: "#888888",
        thTextColor: "#999999",
        tdColor: "#aaaaaa",
        thColor: "#bbbbbb",
        tdColorHover: "#cccccc",
        borderColor: "#dddddd",
      },
    });

    expect(tokens).toMatchObject({
      colorText: "#888888",
      colorTextSecondary: "#999999",
      colorBgContainer: "#aaaaaa",
      colorFillAlter: "#bbbbbb",
      colorFillSecondary: "#cccccc",
      colorBorder: "#dddddd",
      colorBorderSecondary: "#777777",
    });
  });

  it("maps the flat token shape returned by Naive useThemeVars", () => {
    const tokens = mapNaiveThemeToFnTokens({
      primaryColor: "#63e2b7",
      bodyColor: "#101014",
      tableColor: "#18181c",
      popoverColor: "#292933",
      infoColor: "#70c0e8",
      borderRadius: "3px",
    });

    expect(tokens).toMatchObject({
      colorPrimary: "#63e2b7",
      colorBgBase: "#101014",
      colorBgContainer: "#18181c",
      feedbackBg: "#292933",
      colorInfo: "#70c0e8",
      borderRadius: "3px",
    });
  });

  it("creates overrides only for provided Fn tokens", () => {
    const style = createFnThemeStyle({ colorPrimary: "#18a058" });

    expect(style).toEqual({ "--fn-color-primary": "#18a058" });
  });
});
