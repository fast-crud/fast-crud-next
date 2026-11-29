import { computed, readonly, ref, shallowRef, type Ref } from "vue";
import { FN_CRUD_BLANK_COLUMN_KEY } from "./use-fn-crud";
import { isFnComputeValue, useCompute } from "./use-compute";
import type { FnFeedbackApi } from "../../components/provider/context";
import type { FnColumnSettingsColumn, FnCrudColumn, FnCrudOptions, FnCrudPreferenceStorage, FnCrudPreferences, FnTableColumn } from "../../types/index";

const storagePrefix = "fn-crud:";
const { compute, resolveComputedValue } = useCompute();

export function getFnCrudPreferenceKey(id: string | undefined, href: string): string {
  if (id) return `${storagePrefix}${id}`;
  const hashIndex = href.indexOf("#");
  const route = hashIndex >= 0 ? href.slice(hashIndex + 1) : href;
  const routePath = route.split(/[?#]/, 1)[0] || "/";
  if (routePath.startsWith("/")) return `${storagePrefix}${routePath}`;
  try {
    return `${storagePrefix}${new URL(href).pathname}`;
  } catch {
    return `${storagePrefix}/${routePath}`;
  }
}

export function createFnCrudPreferenceStorage(remote?: FnCrudPreferenceStorage): FnCrudPreferenceStorage {
  return {
    async get(key) {
      if (remote) {
        try {
          return await remote.get(key);
        } catch {
          // Keep the local snapshot available when the remote preference service is unreachable.
        }
      }
      const value = globalThis.localStorage?.getItem(key);
      return value ? (JSON.parse(value) as FnCrudPreferences) : undefined;
    },
    async set(key, value) {
      if (remote) {
        try {
          globalThis.localStorage?.setItem(key, JSON.stringify(value));
        } catch {
          // Remote storage remains authoritative when browser storage is unavailable.
        }
        await remote.set(key, value);
        return;
      }
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    },
    async remove(key) {
      if (remote?.remove) await remote.remove(key);
      globalThis.localStorage?.removeItem(key);
    },
  };
}

export function mergeFnCrudPreferences<Row>(columns: Record<string, FnCrudColumn<Row>>, preferences?: FnCrudPreferences): Record<string, FnCrudColumn<Row>> {
  const result: Record<string, FnCrudColumn<Row>> = {};
  const savedColumns = preferences?.columns || {};

  for (const [key, column] of Object.entries(columns)) {
    const saved = savedColumns[key];
    if (!saved) {
      result[key] = column;
      continue;
    }

    const mergeCell = (cell: FnTableColumn<Row>) => {
      const nextCell = { ...cell };
      if (saved.order !== undefined) nextCell.order = saved.order;
      if (saved.fixed !== undefined) {
        if (saved.fixed === null) delete nextCell.fixed;
        else nextCell.fixed = saved.fixed;
      }
      if (saved.show !== undefined) nextCell.show = saved.show;
      if (saved.width !== undefined) nextCell.width = saved.width;
      return nextCell;
    };
    const sourceCell = column.cell;
    const cell = isFnComputeValue(sourceCell)
      ? compute((context) => mergeCell(resolveComputedValue(sourceCell, context) as unknown as FnTableColumn<Row>))
      : mergeCell((sourceCell || {}) as unknown as FnTableColumn<Row>);
    result[key] = { ...column, show: saved.show ?? column.show, cell };
  }

  return result;
}

export function createFnCrudPreferenceSnapshot(columns: FnCrudPreferences["columns"], pageSize?: number, density?: "compact" | "comfort"): FnCrudPreferences {
  return { columns: { ...columns }, pageSize, density };
}

export function getColumnSettings(columns: Record<string, FnCrudColumn<any>>): FnColumnSettingsColumn[] {
  return Object.entries(columns)
    .filter(([key]) => isPreferenceColumn(key))
    .map(([key, column]) => {
      const sourceCell = column.cell;
      const dynamic = isFnComputeValue(sourceCell);
      const cell = dynamic ? undefined : sourceCell;
      return {
        order: cell?.order ?? Number.MAX_SAFE_INTEGER,
        setting: { key, title: column.title, show: column.show ?? cell?.show ?? true, fixed: cell?.fixed, setting: cell?.setting, dynamic },
      };
    })
    .sort((left, right) => left.order - right.order)
    .map(({ setting }) => setting);
}

function isPreferenceColumn(key: string): boolean {
  return key !== "rowHandle" && key !== FN_CRUD_BLANK_COLUMN_KEY && key !== "__fn_selection_column";
}

export function useFnCrudPreferences(props: FnCrudOptions, baseColumns: Readonly<Ref<Record<string, FnCrudColumn<any>>>>, notification: FnFeedbackApi) {
  const savedPreferences = shallowRef<FnCrudPreferences>({ columns: {} });
  const preferencesLoaded = ref(false);
  const storage = computed(() => createFnCrudPreferenceStorage(props.preferenceStorage));
  const pageSize = computed(() => savedPreferences.value.pageSize ?? props.pagination?.pageSize ?? 10);
  const density = computed(() => savedPreferences.value.density ?? props.density ?? "comfort");
  const columns = computed(() => mergeFnCrudPreferences(baseColumns.value, savedPreferences.value));
  const defaultOrderByKey = computed(() => new Map(getColumnSettings(baseColumns.value).map(({ key }, order) => [key, order])));
  let preferencesKey = "";
  let preferenceSaveQueue: Promise<void> = Promise.resolve();

  function savePreferences(): void {
    if (!preferencesLoaded.value || !preferencesKey) return;
    const key = preferencesKey;
    const target = storage.value;
    const { columns, pageSize, density } = savedPreferences.value;
    const snapshot = createFnCrudPreferenceSnapshot(columns, pageSize, density);
    const save = preferenceSaveQueue.then(() => target.set(key, snapshot));
    preferenceSaveQueue = save.catch((error) => {
      notification.error({ message: "列表偏好保存失败", description: String(error) });
    });
  }

  function normalizeColumnPreferences(savedColumns: FnCrudPreferences["columns"]): FnCrudPreferences["columns"] {
    const defaults = defaultOrderByKey.value;
    const result: FnCrudPreferences["columns"] = {};

    for (const [key, saved] of Object.entries(savedColumns)) {
      const base = baseColumns.value[key];
      const defaultOrder = defaults.get(key);
      if (!base || defaultOrder === undefined) continue;
      const cell = isFnComputeValue(base.cell) ? undefined : base.cell;
      const preference = { ...saved };
      if (preference.show === (base.show ?? cell?.show ?? true)) delete preference.show;
      if (preference.fixed === (cell?.fixed ?? null)) delete preference.fixed;
      if (preference.order === cell?.order || preference.order === defaultOrder) delete preference.order;
      if (preference.width === cell?.width) delete preference.width;
      if (Object.keys(preference).length) result[key] = preference;
    }

    return result;
  }

  async function initializePreferences(): Promise<void> {
    preferencesKey = getFnCrudPreferenceKey(props.id, globalThis.location?.href || "");
    try {
      const preferences = await storage.value.get(preferencesKey);
      if (preferences) {
        const { columns, pageSize, density } = preferences;
        savedPreferences.value = {
          columns: normalizeColumnPreferences(columns && typeof columns === "object" ? columns : {}),
          pageSize: typeof pageSize === "number" && Number.isFinite(pageSize) && pageSize > 0 ? pageSize : undefined,
          density: density === "compact" || density === "comfort" ? density : undefined,
        };
      }
    } catch (error) {
      notification.warning?.({ message: "读取列表偏好失败，使用默认设置", description: String(error) });
    } finally {
      preferencesLoaded.value = true;
    }
  }

  function updateColumnSettings(columns: FnColumnSettingsColumn[]): void {
    if (!preferencesLoaded.value) return;
    const defaults = defaultOrderByKey.value;
    const next = { ...savedPreferences.value.columns };

    for (const [order, setting] of columns.entries()) {
      const base = baseColumns.value[setting.key];
      const defaultOrder = defaults.get(setting.key);
      if (!base || defaultOrder === undefined || isFnComputeValue(base.cell) || setting.setting?.show === false || setting.setting?.disabled) continue;

      const preference = { ...next[setting.key] };
      const baseCell = base.cell || {};
      if (setting.show === (base.show ?? baseCell.show ?? true)) delete preference.show;
      else preference.show = setting.show;
      if (setting.fixed === baseCell.fixed) delete preference.fixed;
      else preference.fixed = setting.fixed ?? null;
      if (order === defaultOrder) delete preference.order;
      else preference.order = order;

      if (Object.keys(preference).length) next[setting.key] = preference;
      else delete next[setting.key];
    }

    savedPreferences.value = { ...savedPreferences.value, columns: next };
    savePreferences();
  }

  function saveColumnWidth({ key, width }: { key: string; width: number }): void {
    if (!preferencesLoaded.value || !baseColumns.value[key] || !isPreferenceColumn(key)) return;
    const { columns } = savedPreferences.value;
    savedPreferences.value = { ...savedPreferences.value, columns: { ...columns, [key]: { ...columns[key], width } } };
    savePreferences();
  }

  function resetColumnSettings(): void {
    if (!preferencesLoaded.value) return;
    savedPreferences.value = { ...savedPreferences.value, columns: {} };
    savePreferences();
  }

  function changeDensity(value: "compact" | "comfort"): void {
    if (!preferencesLoaded.value) return;
    savedPreferences.value = { ...savedPreferences.value, density: value };
    props["onUpdate:density"]?.(value);
    savePreferences();
  }

  function toggleDensity(): void {
    changeDensity(density.value === "compact" ? "comfort" : "compact");
  }

  function setPageSize(value: number): void {
    if (!preferencesLoaded.value) return;
    savedPreferences.value = { ...savedPreferences.value, pageSize: value };
    props.pagination?.["onUpdate:pageSize"]?.(value);
    savePreferences();
  }

  return {
    savedPreferences: readonly(savedPreferences),
    preferencesLoaded: readonly(preferencesLoaded),
    columns,
    pageSize,
    density,
    initializePreferences,
    updateColumnSettings,
    changeDensity,
    toggleDensity,
    setPageSize,
    saveColumnWidth,
    resetColumnSettings,
  };
}

export type FnCrudPreferencesController = ReturnType<typeof useFnCrudPreferences>;
