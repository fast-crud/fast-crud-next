<script setup lang="tsx">
import { markRaw, reactive } from "vue";
import { FnCrud, FnInput, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "@fast-crud/fn-admin-shared/service/crud-api";

defineOptions({ name: "CrudFormSlotsDemo" });

interface RowType {
  id: number;
  name: string;
  owner: string;
  environment: string;
  status: string;
}

const api = createCrudApi<RowType>("FnAdminFormSlots");

const slotLabel = (name: string) => <span class="slot-label">{name}</span>;

const crudState = reactive<FnCrudState<RowType>>({
  id: "shared-form-slots-workflows",
  heading: { title: "CRUD 插槽示例", description: "打开新增表单并输入流程名称，查看标题区如何更新，再通过自定义页脚提交。" },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 90 } },
    name: {
      key: "name",
      title: "流程名称",
      search: { component: { name: markRaw(FnInput) as any, vModel: "modelValue", placeholder: "搜索流程名称" } },
      form: { rules: [{ required: true, message: "请输入流程名称" }] },
      cell: { order: 1 },
    },
    owner: { key: "owner", title: "负责人", form: { rules: [{ required: true, message: "请输入负责人" }] }, cell: { order: 2, width: 140 } },
    environment: { key: "environment", title: "环境", form: { value: "测试" }, cell: { order: 3, width: 120 } },
    status: { key: "status", title: "状态", form: { value: "草稿" }, cell: { order: 4, width: 110 } },
  },
  table: { rowKey: "id", minWidth: 700 },
  rowHandle: { width: 150 },
  form: {
    dialog: {
      class: "crud-form-slots-dialog",
      width: 1200,
      title: "发布流程",
      slots: {
        headerLeft: () => slotLabel("headerLeft 标题栏左侧"),
        headerActionLeft: () => slotLabel("headerActionLeft 标题操作左侧"),
        headerActionRight: () => slotLabel("headerActionRight 标题操作右侧"),
        headerRight: (context) => (
          <div class="form-slot-header-right">
            {slotLabel("headerRight 标题右侧")}
            <span class="form-slot-preview">{context?.form?.name || ""}</span>
          </div>
        ),
        bodyTop: () => <div class="slot-band">bodyTop 表单上方</div>,
        bodyLeft: () => <div class="slot-band">bodyLeft 表单左侧</div>,
        bodyRight: () => <div class="slot-band">bodyRight 表单右侧</div>,
        bodyBottom: () => <div class="slot-band">bodyBottom 表单下方</div>,
        footerLeft: () => slotLabel("footerLeft 页脚左侧"),
        footerRight: () => slotLabel("footerRight 页脚右侧"),
      },
    },
  },
  request: { ...api },
}) as unknown as FnCrudState<RowType>;

useFnCrud({ state: crudState });
</script>

<template>
  <div class="crud-page">
    <FnCrud v-bind="crudState" />
  </div>
</template>

<style lang="less">
.crud-form-slots-dialog {
  .form-slot-header-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .slot-label {
    display: inline-flex;
    align-items: center;
    min-height: 24px;
    padding: 0 8px;
    border: 1px solid color-mix(in srgb, var(--fn-color-primary) 35%, var(--fn-color-border));
    border-radius: var(--fn-border-radius);
    color: var(--fn-color-text);
    background: color-mix(in srgb, var(--fn-color-primary) 12%, var(--fn-color-bg-elevated));
    white-space: nowrap;
  }

  .slot-band {
    padding: 10px 12px;
    border: 1px solid color-mix(in srgb, var(--fn-color-primary) 50%, var(--fn-color-border));
    border-radius: var(--fn-border-radius);
    color: var(--fn-color-text);
    background: color-mix(in srgb, var(--fn-color-primary) 20%, var(--fn-color-bg-elevated));
  }

  .form-slot-preview {
    max-width: 240px;
    overflow: hidden;
    color: var(--fn-color-text-secondary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
