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
  reviewerId: number;
  reviewerIds: number[];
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
    name: { key: "name", title: "负责人", cell: { width: 220 } },
    id: { key: "id", title: "编号", cell: { width: 100 } },
  },
  pagination: { show: true, pageSize: 4, pageSizeOptions: ["4"] },
  request: { pageRequest: ownerPageRequest },
};
const state = reactive<FnCrudState<RowType>>({
  id: "shared-component-table-select",
  heading: { title: "表格选择", description: "负责人字段演示单选，复核人字段演示多选。" },
  rowHandle: { width: 150 },
  columns: {
    name: { key: "name", title: "名称", type: "text", form: { rules: [{ required: true, message: "请输入名称" }] }, search: { component: { placeholder: "请输入名称" } } },
    ownerId: {
      search: { component: { placeholder: "请输入负责人编号" } },
      key: "ownerId",
      title: "负责人",
      cell: { component: ownerCell },
      form: {
        component: {
          name: markRaw(FnTableSelect),
          dict: ownerDict,
          crudOptions: ownerCrudOptions,
          dialog: { width: "72vw", title: "选择负责人" },
        },
        rules: [{ required: true, message: "请选择负责人" }],
      },
    },
    reviewerId: {
      search: { component: { placeholder: "请输入复核人编号" } },
      key: "reviewerId",
      title: "复核人",
      cell: { component: ownerCell },
      form: {
        component: {
          name: markRaw(FnTableSelect),
          dict: ownerDict,
          crudOptions: ownerCrudOptions,
          dialog: { width: "560px", title: "选择复核人" },
        },
      },
    },
    reviewerIds: {
      key: "reviewerIds",
      title: "复核人（多选）",
      cell: { component: ownerCell },
      form: {
        component: {
          name: markRaw(FnTableSelect),
          dict: ownerDict,
          crudOptions: ownerCrudOptions,
          multiple: true,
          placeholder: "请选择复核人",
          dialog: { width: "560px", title: "选择复核人" },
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
