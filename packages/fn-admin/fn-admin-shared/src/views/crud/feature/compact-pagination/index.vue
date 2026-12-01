<script setup lang="tsx">
import { reactive, ref } from "vue";
import { FnCrud, type FnCrudExpose, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "../../../../service/crud-api";

defineOptions({ name: "CrudFeatureCompactPaginationDemo" });

interface RowType {
  id: number;
  name: string;
  actor: string;
}

const api = createCrudApi<RowType>("FnAdminDemoCompactPagination");
const crudRef = ref<FnCrudExpose<RowType>>();

const state = reactive<FnCrudState<RowType>>({
  id: "shared-demo-compact-pagination",
  heading: { title: "简洁分页", description: "点击分页箭头逐页查看，或通过操作栏回到第一页。" },
  pagination: { current: 1, simple: true, pageSize: 5, showQuickJumper: false },
  actionbar: {
    buttons: {
      firstPage: {
        text: "回到第一页",
        click: async () => {
          state.pagination!.current = 1;
          await crudRef.value?.table.refresh();
        },
      },
    },
  },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 80 } },
    name: { key: "name", title: "审计事件", type: "text", search: { component: { placeholder: "请输入审计事件" }, width: 180 }, cell: { width: 220 } },
    actor: { key: "actor", title: "操作人", cell: { width: 150 } },
  },
  request: api,
});

useFnCrud({ state, crudRef });
</script>

<template>
  <div class="crud-page showcase-page">
    <FnCrud ref="crudRef" v-bind="state" />
  </div>
</template>
