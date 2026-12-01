<script setup lang="tsx">
import { markRaw, reactive } from "vue";
import { Factory, FlaskConical, Rocket } from "@lucide/vue";
import { DictStore, FnCrud, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "../../../../service/crud-api";

defineOptions({ name: "CrudComponentSelectDemo" });

export interface RowType {
  id: number;
  name: string;
  scopeMultiple: string[];
  scopeTags: string[];
  scopeDisabled: string;
}

const request = createCrudApi<RowType>("FnAdminDemoComponentSelect");

const colorOptions = Array.from({ length: 8 }, (_, index) => ({
  value: `value-${index}`,
  label: `配色 ${index + 1}`,
}));
const scopeDict = new DictStore({
  data: [
    { value: "测试", label: "测试", icon: markRaw(FlaskConical) },
    { value: "预发布", label: "预发布", icon: markRaw(Rocket) },
    { value: "生产", label: "生产", icon: markRaw(Factory) },
    ...colorOptions,
  ],
});
const disabledScopeDict = new DictStore({
  data: [
    { value: "测试", label: "测试", disabled: true },
    { value: "预发布", label: "预发布" },
    { value: "生产", label: "生产" },
  ],
});
const state = reactive<FnCrudState<RowType>>({
  id: "shared-component-select",
  heading: { title: "下拉选择", description: "多选下拉展示八种自动配色，同时保留字典图标示例。" },
  rowHandle: { width: 150 },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 80 } },
    name: { key: "name", title: "单选下拉", type: "dict-select", dict: scopeDict, cell: { width: 140 }, form: { value: "测试" } },
    scopeMultiple: {
      key: "scopeMultiple",
      title: "多选下拉",
      type: "dict-select",
      dict: scopeDict,
      cell: { width: 220, component: { autoColor: true } },
      search: { component: { multiple: true, wrap: false }, width: 160 },
      form: { value: [], component: { multiple: true } },
    },
    scopeTags: {
      key: "scopeTags",
      title: "多选可清除",
      type: "dict-select",
      dict: scopeDict,
      cell: { width: 180 },
      form: { value: [], component: { multiple: true, clearable: true } },
    },
    scopeDisabled: { key: "scopeDisabled", title: "禁用选项", type: "dict-select", dict: disabledScopeDict, cell: { width: 140 }, form: { value: "预发布" } },
  },
  request,
});
useFnCrud({ state });
</script>
<template>
  <div class="crud-page showcase-page">
    <FnCrud v-bind="state" />
  </div>
</template>
