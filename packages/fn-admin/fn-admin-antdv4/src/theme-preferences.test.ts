import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const storageKey = "fn-admin-antdv-primary-color";

function createStorage(savedColor: string | null) {
  return {
    getItem: vi.fn(() => savedColor),
    setItem: vi.fn(),
  };
}

describe("Ant Design Vue Admin theme color preferences", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("defaults to the Ant Design Vue blue when there is no saved color", async () => {
    const storage = createStorage(null);
    vi.stubGlobal("localStorage", storage);

    const { antdvThemePreferences } = await import("./theme-preferences");

    expect(storage.getItem).toHaveBeenCalledWith(storageKey);
    expect(antdvThemePreferences.primaryColor).toBe("#1677ff");
  });

  it("restores a saved palette color", async () => {
    const storage = createStorage("#531dab");
    vi.stubGlobal("localStorage", storage);

    const { antdvThemePreferences } = await import("./theme-preferences");

    expect(antdvThemePreferences.primaryColor).toBe("#531dab");
  });

  it("ignores unsupported saved and selected colors", async () => {
    const storage = createStorage("#ffffff");
    vi.stubGlobal("localStorage", storage);

    const { antdvThemePreferences, setAntdvThemeColor } = await import("./theme-preferences");

    expect(antdvThemePreferences.primaryColor).toBe("#1677ff");
    setAntdvThemeColor("#ffffff");
    expect(antdvThemePreferences.primaryColor).toBe("#1677ff");
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("updates and persists a selected palette color", async () => {
    const storage = createStorage(null);
    vi.stubGlobal("localStorage", storage);

    const { antdvThemePreferences, setAntdvThemeColor } = await import("./theme-preferences");

    setAntdvThemeColor("#08979c");

    expect(antdvThemePreferences.primaryColor).toBe("#08979c");
    expect(storage.setItem).toHaveBeenCalledWith(storageKey, "#08979c");
  });

  it("still updates the active color when browser storage is unavailable", async () => {
    vi.stubGlobal("localStorage", undefined);

    const { antdvThemePreferences, setAntdvThemeColor } = await import("./theme-preferences");

    setAntdvThemeColor("#389e0d");

    expect(antdvThemePreferences.primaryColor).toBe("#389e0d");
  });
});
