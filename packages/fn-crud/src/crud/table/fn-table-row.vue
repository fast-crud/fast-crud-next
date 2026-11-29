<template>
  <tr :class="{ 'fn-table-row-clickable': props.onRowClick }" @click="props.onRowClick?.(props.row, props.index)">
    <template v-if="rowSlot">
      <td :colspan="columns.length"><FnRender :render="rowSlot" :ctx="{ row, index }" /></td>
    </template>
    <template v-else>
      <td
        v-for="column in resolvedColumns"
        :key="column.key"
        :class="props.columnClasses(column)"
        :style="props.columnStyle(column, column.key)"
        :title="column.ellipsis && !column.tooltipContent ? String(getCellValue(row, column) ?? '') : undefined"
      >
        <FnTableCell
          :column="column"
          :context="rowContext"
          :value="getCellValue(row, column)"
          :tooltip="column.tooltipContent"
          @component-ref="setComponentRef(column.key, $event)"
        />
      </td>
    </template>
  </tr>
</template>

<script setup lang="ts">
import get from "lodash-es/get";
import { computed } from "vue";
import FnRender from "../../components/render/fn-render.ts";
import type { FnDynamic, FnRenderSlot, FnRowContext, FnTableColumn, FnTableRow } from "../../types/index.ts";
import { useCompute } from "../use/use-compute";
import FnTableCell from "./fn-table-cell.tsx";

defineOptions({ name: "FnTableRow" });

interface FnTableRowColumn extends FnTableColumn<FnTableRow> {
  key: string;
  sourceCell: FnDynamic<FnTableColumn<FnTableRow>>;
}

const props = defineProps<{
  row: FnTableRow;
  index: number;
  columns: FnTableRowColumn[];
  rowSlot?: FnRenderSlot;
  columnClasses: (column: FnTableRowColumn) => Array<string | undefined>;
  columnStyle: (column: FnTableRowColumn, key: string) => Record<string, any>;
  onRowClick?: (row: FnTableRow, index: number) => void;
}>();

const { resolveComputedValue } = useCompute();
const componentRefs = new Map<string, unknown>();
const rowContext = computed<FnRowContext>(() => ({
  type: "row",
  row: props.row,
  form: props.row,
  index: props.index,
  getComponentRef: (key) => componentRefs.get(key || "default"),
}));

const resolvedColumns = computed(() =>
  props.columns.map((column) => {
    const cell = resolveComputedValue(column.sourceCell, rowContext.value) as FnTableColumn<FnTableRow>;
    const tooltip = cell.show === false ? undefined : cell.tooltip;
    const tooltipContent = tooltip === true ? String(getCellValue(props.row, column) ?? "") : typeof tooltip === "function" ? tooltip(rowContext.value) : tooltip;
    return { ...column, ...cell, key: column.key, title: cell.title ?? column.title, tooltipContent };
  }),
);

function getCellValue(row: FnTableRow, column: FnTableRowColumn): unknown {
  return get(row, column.key);
}

function setComponentRef(key: string, instance: unknown): void {
  if (instance) {
    componentRefs.set(key, instance);
  } else {
    componentRefs.delete(key);
  }
}
</script>

<style lang="less">
.fn-table-cell {
  min-width: 0;

  .fn-table-cell-trigger {
    min-width: 0;
  }

  &--ellipsis,
  &--ellipsis .fn-table-cell-trigger {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
