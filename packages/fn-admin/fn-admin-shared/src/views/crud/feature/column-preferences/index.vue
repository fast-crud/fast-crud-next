<script setup lang="tsx">
import { reactive } from "vue";
import { FnCrud, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "../../../../service/crud-api";

defineOptions({ name: "CrudFeatureColumnPreferencesDemo" });

interface RowType {
  id: number;
  name: string;
  owner: string;
  region: string;
  note: string;
}

const api = createCrudApi<RowType>("FnAdminDemoColumnPreferences");

const state = reactive<FnCrudState<RowType>>({
  id: "shared-demo-column-preferences",
  heading: { title: "列配置偏好", description: "打开「列设置」调整显隐和顺序，拖动列边缘调整宽度，刷新后查看保存结果。" },
  density: "compact",
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 80 } },
    name: { key: "name", title: "资产", type: "text", search: { component: { placeholder: "请输入资产" }, width: 180 }, cell: { width: 220 } },
    region: { key: "region", title: "区域", cell: { width: 160 } },
    note: { key: "note", title: "用途", cell: { width: 180 } },
    owner: { key: "owner", title: "责任人", cell: { width: 180 } },
  },
  request: api,
});

useFnCrud({ state });
</script>

<template>
  <div class="crud-page showcase-page">
    <FnCrud v-bind="state" />
  </div>
</template>
