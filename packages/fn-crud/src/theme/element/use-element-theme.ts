export function useElementTheme(): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.fnTheme = "element";
  }
}
