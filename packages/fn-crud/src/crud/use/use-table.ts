import { computed, nextTick, reactive, ref } from "vue";
import { useTableProps } from "./use-crud-props";
import { useSelection } from "./use-selection";
import { getColumnSettings, type FnCrudPreferencesController } from "./use-preferences";
import type { FnColumnSettingsColumn, FnCrudOptions, FnTableFilterChange, FnTableRow } from "../../types/index";

export function useTable(props: FnCrudOptions, searchForm: Record<string, any>, preferences: FnCrudPreferencesController) {
  const data = ref<FnTableRow[]>([]);
  const loading = ref(false);
  const columnSettingsOpen = ref(false);
  const size = computed(() => props.size ?? 13);
  const { pageSize, density } = preferences;
  const page = reactive({
    get current() {
      return props.pagination?.current || 1;
    },
    get pageSize() {
      return pageSize.value;
    },
    total: 0,
  });
  const sort = ref({ prop: "", asc: true });
  const tabsCounts = ref<Record<string, number>>({});
  const selection = useSelection(props, data);
  const tableColumns = computed(() => {
    const columns = preferences.columns.value;
    if (!selection.selectionColumn.value) return columns;
    return { __fn_selection_column: selection.selectionColumn.value, ...columns };
  });
  const columnSettingsColumns = computed<FnColumnSettingsColumn[]>(() => getColumnSettings(tableColumns.value));
  const tableProps = useTableProps(
    props, tableColumns, data, loading, sort, size, density, changeSort, preferences.saveColumnWidth, searchForm, changeFilter, preferences.preferencesLoaded,
  );
  const columnSettingsProps = computed(() => ({
    modelValue: columnSettingsOpen.value,
    columns: columnSettingsColumns.value,
    "onUpdate:modelValue": (value: boolean) => (columnSettingsOpen.value = value),
    "onUpdate:columns": preferences.updateColumnSettings,
  }));
  let requestId = 0;

  async function refresh(): Promise<void> {
    const id = ++requestId;
    loading.value = true;
    try {
      await nextTick();
      if (id !== requestId) return;
      const query = Object.fromEntries(Object.entries(searchForm).filter(([, value]) => value !== "" && value !== null && value !== undefined));
      const sortQuery = sort.value.prop ? sort.value : undefined;
      const { current, pageSize } = page;
      const result = await props.request.pageRequest({ page: { offset: (current - 1) * pageSize, limit: pageSize }, query, sort: sortQuery });
      if (id !== requestId || page.current !== current || page.pageSize !== pageSize) return;
      const total = result.total || 0;
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      if (current > lastPage) {
        updateCurrentPage(lastPage);
        await nextTick();
        if (id !== requestId) return;
        if (page.current < current || page.pageSize !== pageSize) {
          await refresh();
          return;
        }
      }
      data.value = result.records || [];
      selection.syncSelectionForRows(data.value);
      page.total = total;
      tabsCounts.value = result.tabsCounts || {};
    } finally {
      if (id === requestId) loading.value = false;
    }
  }

  function updateCurrentPage(current: number): void {
    if (page.current === current) return;
    props.pagination?.["onUpdate:current"]?.(current);
  }

  function applySearch(): void {
    updateCurrentPage(1);
    void refresh();
  }

  function changeSort(value: { prop: string; asc: boolean }): void {
    sort.value = value;
    applySearch();
  }

  function changeFilter(change: FnTableFilterChange): void {
    if (change.values.length) {
      searchForm[change.key] = [...change.values];
    } else {
      delete searchForm[change.key];
    }
    applySearch();
    props.table?.onFilterChange?.(change);
  }

  async function turnPage({ current, pageSize: nextPageSize }: { current: number; pageSize: number }): Promise<void> {
    if (!preferences.preferencesLoaded.value) return;
    const pageSizeChanged = page.pageSize !== nextPageSize;
    updateCurrentPage(current);
    if (pageSizeChanged) {
      preferences.setPageSize(nextPageSize);
    }
    await refresh();
  }

  function changePage(current: number, pageSize: number): void {
    void turnPage({ current, pageSize });
  }

  return {
    ...selection,
    data,
    loading,
    columnSettingsOpen,
    size,
    pageSize,
    density,
    page,
    sort,
    tabsCounts,
    tableColumns,
    columnSettingsColumns,
    tableProps,
    columnSettingsProps,
    refresh,
    applySearch,
    changeSort,
    turnPage,
    changePage,
  };
}
