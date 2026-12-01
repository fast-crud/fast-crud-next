<script setup lang="tsx">
import { markRaw, reactive } from "vue";
import { FnCrud, FnSwitch, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "../../../../service/crud-api";

defineOptions({ name: "CrudComponentSwitchDemo" });

export interface RowType {
  id: number;
  name: string;
  enabled: boolean;
  switchValue: boolean;
}

const request = createCrudApi<RowType>("FnAdminDemoComponentSwitch");
const switchComponent = {
  name: markRaw(FnSwitch),
  label: "启用状态",
  checkedLabel: "开",
  uncheckedLabel: "关",
};

const state = reactive<FnCrudState<RowType>>({
  id: "shared-component-switch",
  heading: { title: "开关", description: "在列表、搜索和表单字段中使用 FnSwitch，并查看选中显示「开」、未选中显示「关」。" },
  rowHandle: { width: 150 },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 80 } },
    name: { key: "name", title: "名称", type: "text", cell: { width: 220 }, form: { value: "开关示例" }, search: { component: { placeholder: "请输入名称" } } },
    enabled: {
      key: "enabled",
      title: "启用状态",
      cell: { width: 130, component: switchComponent },
      form: { value: true, component: switchComponent },
      search: { component: switchComponent },
    },
    switchValue: {
      key: "switchValue",
      title: "第二个开关",
      cell: { width: 130, component: switchComponent },
      form: { value: false, component: switchComponent },
    },
  },
  request,
});
useFnCrud({ state });
</script>
<template>
  <div class="crud-page showcase-page"><FnCrud v-bind="state" /></div>
</template>
