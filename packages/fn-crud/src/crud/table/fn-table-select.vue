<template>
  <div class="fn-table-select">
    <div
      class="fn-table-select-control"
      :class="{ 'is-disabled': disabled }"
      :role="disabled ? undefined : 'button'"
      :tabindex="disabled ? -1 : 0"
      :aria-label="placeholder"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="openDialog"
      @keydown="handleKeydown"
    >
      <span class="fn-table-select-value" :class="{ 'is-placeholder': !displayLabel }">{{ displayLabel || placeholder }}</span>
      <span class="fn-table-select-suffix">
        <button v-if="hasValue && allowClear && !disabled" class="fn-table-select-clear" type="button" aria-label="清除选择" @click.stop="clear">
          <X width="1em" height="1em" />
        </button>
        <Search v-else width="1em" height="1em" />
      </span>
    </div>
    <Teleport to="body">
      <FnModal v-bind="dialogProps" v-model:open="open" class="fn-table-select-dialog" @confirm="confirm">
        <div class="fn-table-select-content"><FnCrud v-bind="tableOptions" /></div>
        <template #footerLeft>
          <span class="fn-table-select-summary">{{ draftSummary }}</span>
        </template>
      </FnModal>
    </Teleport>
  </div>
</template>

<script setup lang="tsx">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { Search, X } from "@lucide/vue";
import FnCrud from "../fn-crud.vue";
import FnModal from "../../components/overlay/fn-modal.vue";
import { useFnUiServices } from "../../components/use/use-fn-ui-services";
import { useMerge } from "../../components/use/use-merge";
import type { FnCrudOptions, FnModalProps, FnTablePageQuery, FnTablePageResult, FnTableRow, FnTableSelectProps } from "../../types/index.ts";

defineOptions({ name: "FnTableSelect" });

const props = withDefaults(defineProps<FnTableSelectProps>(), { title: "选择记录", placeholder: "请选择", multiple: false, disabled: false, allowClear: true });
const { notification } = useFnUiServices();
const { merge } = useMerge();
type TableSelectValue = string | number;
type TableSelectModelValue = TableSelectValue | TableSelectValue[] | undefined;
const emit = defineEmits<{
  "update:modelValue": [value: TableSelectModelValue];
  change: [value: TableSelectModelValue, row: FnTableRow | FnTableRow[] | undefined];
}>();
const open = ref(false);
const resolvedRows = ref<FnTableRow[]>([]);
const confirmedRows = ref<FnTableRow[]>([]);
const draftRows = ref<FnTableRow[]>([]);
const draftKeys = ref<TableSelectValue[]>([]);
const currentPage = ref<number>();
const modelKeys = computed(() => {
  const values = getValues(props.modelValue);
  return props.multiple ? values : values.slice(0, 1);
});
const hasValue = computed(() => modelKeys.value.length > 0);
const selectedRows = computed(() => modelKeys.value.map(findKnownRow).filter((row): row is FnTableRow => row !== undefined));
const displayLabel = computed(() => modelKeys.value.map((key) => getLabelForKey(key, [...confirmedRows.value, ...resolvedRows.value, ...draftRows.value])).join("、"));
const draftSummary = computed(() => {
  if (draftKeys.value.length === 0) {
    return props.multiple ? "请选择记录" : "请选择一条记录";
  }
  const label = draftKeys.value.map((key) => getLabelForKey(key, [...draftRows.value, ...confirmedRows.value, ...resolvedRows.value])).join("、");
  return props.multiple ? `已选择 ${draftKeys.value.length} 条记录：${label}` : `已选择：${label}`;
});
function getValues(value: TableSelectModelValue): TableSelectValue[] {
  const values = Array.isArray(value) ? value : value === undefined || value === null || value === "" ? [] : [value];
  return values.filter((item): item is TableSelectValue => typeof item === "string" || typeof item === "number");
}
function findRow(key: TableSelectValue, rows: FnTableRow[]): FnTableRow | undefined {
  return rows.find((row) => String(getKey(row)) === String(key));
}
function findKnownRow(key: TableSelectValue): FnTableRow | undefined {
  return findRow(key, [...confirmedRows.value, ...resolvedRows.value, ...draftRows.value]);
}
function getKnownKey(key: TableSelectValue): TableSelectValue {
  const row = findKnownRow(key);
  return row ? getKey(row) ?? key : key;
}
function findDraftRow(key: TableSelectValue): FnTableRow | undefined {
  return findRow(key, [...draftRows.value, ...confirmedRows.value, ...resolvedRows.value]);
}
function getLabelForKey(key: TableSelectValue, rows: FnTableRow[]): string {
  const row = findRow(key, rows);
  return row ? getLabel(row) : String(key);
}
function selectRow(row: FnTableRow): void {
  const key = getKey(row);
  if (key !== undefined) {
    draftKeys.value = [key];
    draftRows.value = [row];
  }
}
function handleRowClick(row: FnTableRow): void {
  if (!props.multiple) {
    selectRow(row);
    return;
  }
  const key = getKey(row);
  if (key !== undefined && !draftRows.value.some((selectedRow) => String(getKey(selectedRow)) === String(key))) {
    draftRows.value = [...draftRows.value, row];
  }
}
function getKey(row: FnTableRow): string | number | undefined {
  const value = row[props.dict.value || "id"];
  if (typeof value === "string" || typeof value === "number") {
    return value;
  }
  return undefined;
}
function getLabel(row: FnTableRow): string {
  if (typeof props.dict.label === "function") {
    return props.dict.label(row);
  }
  const label = row[props.dict.label || "label"];
  return typeof label === "string" || typeof label === "number" ? String(label) : String(getKey(row) ?? "");
}
let loadId = 0;
let draftLoadId = 0;
let draftSelectionRequest: Promise<void> = Promise.resolve();
watch(
  () => [props.modelValue, props.multiple] as const,
  async ([value]) => {
    const id = ++loadId;
    const parsedValues = getValues(value);
    const values = props.multiple ? parsedValues : parsedValues.slice(0, 1);
    if (values.length === 0) {
      resolvedRows.value = [];
      confirmedRows.value = [];
      return;
    }
    const cachedRows = values.map(findKnownRow);
    if (cachedRows.every((row) => row !== undefined)) {
      resolvedRows.value = cachedRows;
      return;
    }
    if (!props.dict.getNodesByValues) {
      resolvedRows.value = cachedRows.filter((row): row is FnTableRow => row !== undefined);
      return;
    }
    try {
      const rows = await props.dict.getNodesByValues(values);
      if (id === loadId) {
        resolvedRows.value = values.map((key) => findRow(key, rows) ?? findKnownRow(key)).filter((row): row is FnTableRow => row !== undefined);
        confirmedRows.value = [];
      }
    } catch {
      if (id === loadId) notification.error({ message: "已选记录加载失败，请重新选择" });
    }
  },
  { immediate: true, deep: true },
);
async function updateDraftSelection(keys: TableSelectValue[]): Promise<void> {
  const id = ++draftLoadId;
  draftKeys.value = keys.map(getKnownKey);
  draftRows.value = keys.map(findKnownRow).filter((row): row is FnTableRow => row !== undefined);
  if (keys.length === 0 || !props.dict.getNodesByValues) {
    return;
  }
  try {
    const rows = await props.dict.getNodesByValues(keys);
    if (id === draftLoadId) {
      const selectedRows = keys.map((key) => findRow(key, rows) ?? findKnownRow(key));
      draftRows.value = selectedRows.filter((row): row is FnTableRow => row !== undefined);
      draftKeys.value = selectedRows.map((row, index) => (row ? getKey(row) ?? keys[index] : keys[index]));
    }
  } catch {
    if (id === draftLoadId) notification.error({ message: "已选记录加载失败，请重新选择" });
  }
}
const tableOptions = computed<FnCrudOptions<FnTableRow>>(() => ({
  ...props.crudOptions,
  heading: { show: false },
  actionbar: { show: false, buttons: {} },
  toolbar: { show: false, buttons: {} },
  rowSelect: {
    type: props.multiple ? "multiple" : "single",
    crossPage: props.multiple,
    selectedRowKeys: draftKeys.value,
    onChange: (keys, row) => {
      if (props.multiple) {
        draftSelectionRequest = updateDraftSelection(keys);
        return;
      }
      draftKeys.value = row && getKey(row) !== undefined ? [getKey(row)!] : [];
      draftRows.value = row ? [row] : [];
    },
  },
  rowHandle: { show: false },
  table: {
    ...props.crudOptions.table,
    rowKey: props.dict.value || "id",
    onRowClick: handleRowClick,
  },
  columns: props.crudOptions.columns,
  pagination: merge({}, props.crudOptions.pagination, {
    show: props.crudOptions.pagination?.show ?? true,
    current: currentPage.value ?? props.crudOptions.pagination?.current ?? 1,
    "onUpdate:current": (current: number) => {
      currentPage.value = current;
      props.crudOptions.pagination?.["onUpdate:current"]?.(current);
    },
  }),
  request: {
    pageRequest: async (query: FnTablePageQuery): Promise<FnTablePageResult<FnTableRow>> => {
      try {
        return await props.crudOptions.request.pageRequest(query);
      } catch {
        notification.error({ message: "列表加载失败，请重新查询" });
        return { records: [], total: 0 };
      }
    },
  },
}));
const dialogProps = computed<FnModalProps>(() =>
  merge({}, { title: props.title, buttons: { reset: { show: false }, confirm: { disabled: draftKeys.value.length === 0 } } }, props.dialog),
);
function openDialog(): void {
  if (props.disabled) {
    return;
  }
  draftLoadId++;
  draftSelectionRequest = Promise.resolve();
  draftKeys.value = [...modelKeys.value];
  draftRows.value = [...selectedRows.value];
  if (props.multiple && draftKeys.value.length > 0) {
    draftSelectionRequest = updateDraftSelection(draftKeys.value);
  }
  currentPage.value = undefined;
  open.value = true;
}
function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }
  event.preventDefault();
  openDialog();
}
async function confirm(): Promise<void> {
  if (draftKeys.value.length === 0 || props.disabled) {
    return;
  }
  await draftSelectionRequest;
  const keys = [...draftKeys.value];
  const rows = keys.map(findDraftRow).filter((row): row is FnTableRow => row !== undefined);
  const value = props.multiple ? keys : keys[0];
  resolvedRows.value = rows;
  confirmedRows.value = rows;
  emit("update:modelValue", value);
  emit("change", value, props.multiple ? rows : rows[0]);
  open.value = false;
}
function clear(): void {
  draftLoadId++;
  draftSelectionRequest = Promise.resolve();
  draftKeys.value = [];
  draftRows.value = [];
  const value = props.multiple ? [] : undefined;
  emit("update:modelValue", value);
  emit("change", value, value === undefined ? undefined : []);
}
onBeforeUnmount(() => {
  loadId++;
  draftLoadId++;
});
</script>

<style lang="less">
.fn-table-select {
  width: 100%;
  .fn-table-select-control {
    display: flex;
    width: 100%;
    min-height: 34px;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 10px;
    border: 1px solid var(--fn-color-border);
    border-radius: var(--fn-border-radius, 6px);
    background: var(--fn-color-bg-container);
    cursor: pointer;
    outline: 2px solid transparent;
    outline-offset: 2px;
    transition: outline-color var(--fn-focus-duration, 120ms) ease-out;

    @media (forced-colors: active) {
      &:not(:focus-visible) {
        outline: none;
      }
    }

    &:focus-visible {
      outline-color: var(--fn-color-primary);
    }
  }
  .fn-table-select-control.is-disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .fn-table-select-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fn-table-select-value.is-placeholder {
    color: var(--fn-color-text-tertiary);
  }
  .fn-table-select-suffix {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--fn-color-text-tertiary);
  }
  .fn-table-select-clear {
    display: flex;
    align-items: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fn-color-text-tertiary);
    cursor: pointer;
  }
}
.fn-table-select-dialog {
  --fn-color-bg-container: var(--fn-color-bg-elevated);

  .fn-table-select-content {
    display: flex;
    height: min(460px, 55vh);
    min-height: 0;
    overflow: hidden;
    background: var(--fn-color-bg-elevated);

    .fn-crud {
      min-height: 0;
      padding: 0;
    }
    .fn-crud-footer {
      flex-shrink: 0;
    }
    .fn-table {
      margin: 0;
    }
    .fn-crud-header {
      margin-bottom: 12px;
    }
  }
  .fn-table-select-summary {
    min-width: 0;
    overflow: hidden;
    color: var(--fn-color-text-secondary);
    margin-right: auto;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
