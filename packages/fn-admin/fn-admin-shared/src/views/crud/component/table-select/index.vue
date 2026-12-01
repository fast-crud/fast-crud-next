<script setup lang="tsx">
import { markRaw, reactive } from "vue";
import { DictStore, FnCrud, FnDictTag, FnTableSelect, type FnCrudState } from "@fast-crud/fast-crud-next";
import { useFnCrud } from "@fast-crud/fast-crud-next";
import type { FnTablePageQuery, FnTablePageResult } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "../../../../service/crud-api";

defineOptions({ name: "CrudComponentTableSelectDemo" });

export interface RowType {
  id: number;
  name: string;
  ownerId: number;
  reviewerId: number[];
}

const request = createCrudApi<RowType>("FnAdminDemoComponentTableSelect");

type Owner = { id: number; name: string };

const ownerPageRequest = (query: FnTablePageQuery) => request.custom<FnTablePageResult<Owner>>("owners/page", query);

const getOwnersByValues = (ids: (string | number)[]) => request.custom<Owner[]>("owners/byIds", { ids });

const ownerDict = new DictStore({
  value: "id",
  label: "name",
  getDataFunc: async () => {
    const result = await ownerPageRequest({ page: { offset: 0, limit: 8 }, query: {} });
    return result.records;
  },
  getNodesByValues: (values) => getOwnersByValues(values.map(String)),
});
const ownerOptions = ownerDict.getOptions();
const ownerCell = { name: markRaw(FnDictTag), options: ownerOptions, autoColor: true };
const ownerCrudOptions = {
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 100 } },
    name: { key: "name", title: "负责人", cell: { width: 220 } },
  },
  pagination: { show: true, pageSize: 4, pageSizeOptions: ["4"] },
  request: { pageRequest: ownerPageRequest },
};
const state = reactive<FnCrudState<RowType>>({
  id: "shared-component-table-select",
  heading: { title: "表格选择", description: "负责人支持单选，复核人支持跨页多选。点击弹窗里的行可选中或取消选中。" },
  rowHandle: { width: 150 },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 80 } },
    name: { key: "name", title: "名称", type: "text", form: { rules: [{ required: true, message: "请输入名称" }] }, search: { show:true}  },
    ownerId: {
      key: "ownerId",
      title: "负责人",
      cell: { component: ownerCell },
      form: {
        component: {
          name: markRaw(FnTableSelect),
          dict: ownerDict,
          crudOptions: ownerCrudOptions,
          dialog: { width: "800px", title: "选择负责人" },
        },
        rules: [{ required: true, message: "请选择负责人" }],
      },
    },
    reviewerId: {
      search: { component: { placeholder: "请输入复核人编号" } },
      key: "reviewerId",
      title: "复核人（多选）",
      cell: { component: ownerCell ,width: 300},
      form: {
        component: {
          name: markRaw(FnTableSelect),
          dict: ownerDict,
          crudOptions: ownerCrudOptions,
          multiple: true,
          placeholder: "请选择复核人（多选）",
          dialog: { width: "800px", title: "选择复核人（多选）" },
        },
      },
    },
  },
  request,
});
useFnCrud({ state });
</script>
<template>
  <div class="crud-page showcase-page"><FnCrud v-bind="state" /></div>
</template>
