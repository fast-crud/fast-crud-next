import { createSSRApp, type FunctionalComponent } from "vue";
import { renderToString, type SSRContext } from "vue/server-renderer";
import { expect, it, vi } from "vitest";
import { fnUiServicesKey, uiContext } from "../../components/provider/context";
import type { FnModalProps, FnTableSelectProps } from "../../types/index";
import { DictStore } from "../dict/dict";
import FnTableSelect from "./fn-table-select.vue";

let clickRow = false;
let repeatRowClick = false;
let selectWithRadio = false;
let triggerMultipleSelection = false;
let renderedRowSelect: { type?: string; crossPage?: boolean } | undefined;
let renderedPagination: { show?: boolean; pageSize?: number } | undefined;
vi.mock("../fn-crud.vue", () => ({
  default: (props: {
    table?: { onRowClick?: (row: Record<string, any>, index: number) => void };
    rowSelect?: { type?: string; crossPage?: boolean; selectedRowKeys?: Array<string | number>; onChange?: (keys: string[], row?: Record<string, any>) => void };
    pagination?: { show?: boolean; pageSize?: number };
  }) => {
    renderedRowSelect = props.rowSelect;
    renderedPagination = props.pagination;
    if (clickRow) {
      const row = { id: 1, name: "负责人甲" };
      if (selectWithRadio) props.rowSelect?.onChange?.(["1"], row);
      else {
        props.table?.onRowClick?.(row, 0);
        if (repeatRowClick) props.table?.onRowClick?.(row, 0);
      }
    }
    if (triggerMultipleSelection) {
      props.rowSelect?.onChange?.(["2"]);
      const row = { id: 1, name: "负责人甲" };
      props.table?.onRowClick?.(row, 0);
      if (repeatRowClick) props.table?.onRowClick?.(row, 0);
    }
    return null;
  },
}));

vi.mock("../../components/overlay/fn-modal.vue", async (importOriginal) => {
  const { default: FnModal } = await importOriginal<typeof import("../../components/overlay/fn-modal.vue")>();
  // SSR 无法点击触发器，直接渲染已打开的弹窗以验证传入的配置。
  const OpenModal: FunctionalComponent<FnModalProps> = (props, { slots }) => <FnModal {...props} open v-slots={slots} />;
  OpenModal.inheritAttrs = false;
  return { default: OpenModal };
});

async function renderDialog(options: { dialog?: FnTableSelectProps["dialog"]; multiple?: boolean; pagination?: FnTableSelectProps["crudOptions"]["pagination"] } = {}) {
  const app = createSSRApp(FnTableSelect, {
    title: "选择记录",
    dialog: options.dialog,
    multiple: options.multiple,
    dict: new DictStore({ label: "name" }),
    crudOptions: {
      columns: {},
      pagination: options.pagination,
      search: { show: false },
      request: { pageRequest: async () => ({ records: [], total: 0 }) },
    },
  });
  app.provide(fnUiServicesKey, uiContext.getServices());
  const context: SSRContext = {};
  await renderToString(app, context);
  return context.teleports?.body;
}

it("未指定弹窗宽度时使用 FnModal 的默认宽度", async () => {
  expect(await renderDialog()).toContain('style="width:920px;"');
});

it("将自定义宽度、标题和按钮文案传给弹窗，保留按钮的默认配置", async () => {
  const html = await renderDialog({ dialog: {
    width: "70vw",
    title: "选择发布单",
    buttons: { confirm: { text: "选中此项" } },
  } });

  expect(html).toContain('style="width:70vw;"');
  expect(html).toContain("选择发布单");
  expect(html).toContain("选中此项");
  expect(html).toContain("请选择一条记录");
  expect(html).toMatch(/<button[^>]* disabled[^>]* aria-label="选中此项"/);
  expect(html).not.toContain("重置");
});

it("单击表格行时暂存该行并更新选择摘要", async () => {
  clickRow = true;
  const html = await renderDialog();
  clickRow = false;

  expect(html).toContain("已选择：负责人甲");
});

it("单选按钮直接提供被点击的记录", async () => {
  clickRow = selectWithRadio = true;
  try {
    expect(await renderDialog()).toContain("已选择：负责人甲");
  } finally {
    clickRow = selectWithRadio = false;
  }
});

it.each([false, true])("点击行可选中，再点同一行可取消（多选：%s）", async (multiple) => {
  clickRow = true;
  try {
    expect(await renderDialog({ multiple })).toContain(multiple ? "已选择 1 条记录：负责人甲" : "已选择：负责人甲");
    repeatRowClick = true;
    expect(await renderDialog({ multiple })).toContain(multiple ? "请选择记录" : "请选择一条记录");
  } finally {
    clickRow = repeatRowClick = false;
  }
});

it("默认显示分页并保留表格选择器中的分页配置", async () => {
  await renderDialog();
  expect(renderedPagination?.show).toBe(true);

  await renderDialog({ pagination: { pageSize: 4 } });
  expect(renderedPagination?.show).toBe(true);
  expect(renderedPagination?.pageSize).toBe(4);

  await renderDialog({ pagination: { show: false } });
  expect(renderedPagination?.show).toBe(false);
});

it("多选模式使用可跨页保留的多选行选择并显示选择数量", async () => {
  triggerMultipleSelection = true;
  try {
    const html = await renderDialog({ multiple: true });
    expect(renderedRowSelect?.type).toBe("multiple");
    expect(renderedRowSelect?.crossPage).toBe(true);
    expect(html).toContain("已选择 2 条记录：2、负责人甲");
    repeatRowClick = true;
    expect(await renderDialog({ multiple: true })).toContain("已选择 1 条记录：2");
  } finally {
    triggerMultipleSelection = repeatRowClick = false;
  }
});

it("FnForm 字段配置的 multiple 会传入 FnTableSelect", async () => {
  const { default: FnForm } = await import("../../components/form/fn-form.vue");
  const app = createSSRApp(FnForm, {
    initialForm: { reviewerId: [1, 2] },
    columns: {
      reviewerId: {
        title: "复核人（多选）",
        component: {
          name: FnTableSelect,
          dict: new DictStore({ label: "name" }),
          multiple: true,
          dialog: { title: "选择复核人（多选）" },
          crudOptions: {
            columns: {},
            search: { show: false },
            request: { pageRequest: async () => ({ records: [], total: 0 }) },
          },
        },
      },
    },
  });
  app.provide(fnUiServicesKey, uiContext.getServices());

  const context: SSRContext = {};
  const html = await renderToString(app, context);

  expect(html).toContain("fn-select--multiple");
  expect(html).toContain("fn-select--single-line");
  expect(html).toMatch(/<button[^>]*class="fn-select-input fn-select-dialog-trigger"[^>]*aria-haspopup="dialog"/);
  expect(html).toContain('aria-label="移除 1"');
  expect(html).toContain('aria-label="移除 2"');
  expect(renderedRowSelect?.type).toBe("multiple");
  expect(context.teleports?.body).toContain("选择复核人（多选）");
});
