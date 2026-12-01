<script setup lang="tsx">
import { markRaw, reactive } from "vue";
import { FnCopyable, FnCrud, FnInputNumber, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "../../../../service/crud-api";

defineOptions({ name: "CrudComponentTextDemo" });

export interface RowType {
  id: number;
  name: string;
  numberText: number;
  priceText: string;
  searchText: string;
  longText: string;
}

const request = createCrudApi<RowType>("FnAdminDemoComponentText");

const state = reactive<FnCrudState<RowType>>({
  id: "shared-component-text",
  heading: { title: "文本输入", description: "在新增或编辑表单中使用文本、数字及组合输入控件。" },
  rowHandle: { width: 150 },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 80 } },
    name: {
      key: "name",
      title: "普通文本",
      type: "text",
      cell: { width: 180, component: { name: markRaw(FnCopyable), vModel: "text" } },
      form: { rules: [{ required: true, message: "请输入名称" }] },
      search: { component: { placeholder: "搜索普通文本" } },
    },
    numberText: {
      key: "numberText",
      title: "数字输入",
      type: "text",
      cell: { width: 140, component: { name: markRaw(FnCopyable), vModel: "text" } },
      form: { component: { name: markRaw(FnInputNumber) }, value: 10 },
      search: { component: { placeholder: "搜索数字输入" } },
    },
    priceText: {
      title: "前后缀输入",
      type: "text",
      cell: { width: 160 },
      form: { component: { prefix: "¥", suffix: "RMB" }, value: "100" },
    },
    searchText: {
      title: "后置按钮",
      type: "text",
      cell: { width: 220 },
      form: { component: { placeholder: "输入服务名称", afterButton: { text: "搜索" } }, value: "" },
    },
    longText: {
      title: "多行文本",
      type: "textarea",
      cell: { width: 260, ellipsis: true, tooltip: true },
      form: { value: "请输入多行内容" },
    },
  },
  request,
});
useFnCrud({ state });
</script>
<template>
  <div class="crud-page showcase-page"><FnCrud v-bind="state" /></div>
</template>
