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

const state = reactive<FnCrudState<RowType>>({
  id: "shared-component-switch",
  heading: { title: "开关", description: "在新增或编辑表单中使用 FnSwitch。" },
  rowHandle: { width: 150 },
  columns: {
    name: { key: "name", title: "名称", type: "text", cell: { width: 220 }, form: { value: "开关示例" }, search: { component: { placeholder: "请输入名称" } } },
    enabled: {
      key: "enabled",
      title: "启用开关",
      cell: { width: 130, component: { name: markRaw(FnSwitch) } },
      form: { value: true, component: { name: markRaw(FnSwitch) } },
      search: { component: { placeholder: "筛选启用状态" } },
    },
    switchValue: {
      key: "switchValue",
      title: "第二个开关",
      cell: { width: 130, component: { name: markRaw(FnSwitch) } },
      form: { value: false, component: { name: markRaw(FnSwitch) } },
    },
  },
  request,
});
useFnCrud({ state });
</script>
<template>
  <div class="crud-page showcase-page"><FnCrud v-bind="state" /></div>
</template>
