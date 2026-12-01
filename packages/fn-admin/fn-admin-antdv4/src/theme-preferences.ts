import { reactive } from "vue";

export const antdvThemeColors = [
  { name: "blue", value: "#1677ff" },
  { name: "green", value: "#389e0d" },
  { name: "cyan", value: "#08979c" },
  { name: "purple", value: "#531dab" },
  { name: "magenta", value: "#c41d7f" },
  { name: "orange", value: "#ad4e00" },
] as const;

export type AntdvThemeColor = (typeof antdvThemeColors)[number]["value"];

const storageKey = "fn-admin-antdv-primary-color";
const defaultColor: AntdvThemeColor = "#1677ff";

function isAntdvThemeColor(value: unknown): value is AntdvThemeColor {
  return antdvThemeColors.some((option) => option.value === value);
}

function readStoredColor(): AntdvThemeColor {
  if (typeof localStorage === "undefined") return defaultColor;
  const savedColor = localStorage.getItem(storageKey);
  return isAntdvThemeColor(savedColor) ? savedColor : defaultColor;
}

export const antdvThemePreferences = reactive({ primaryColor: readStoredColor() });

export function setAntdvThemeColor(value: unknown): void {
  if (!isAntdvThemeColor(value) || antdvThemePreferences.primaryColor === value) return;

  antdvThemePreferences.primaryColor = value;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(storageKey, value);
  }
}
