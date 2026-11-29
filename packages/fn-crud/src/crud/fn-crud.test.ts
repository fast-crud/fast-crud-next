import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { parse, compileScript } from "@vue/compiler-sfc";
import ts from "typescript";
import { expect, it, vi } from "vitest";
import { computed, reactive, ref } from "vue";
import { getFnTableRowKey } from "./table/row-key.ts";
import { isFnComputeValue, useCompute } from "./use/use-compute";
import * as crudUse from "./use/use-crud-props.tsx";
import * as tableUse from "./use/use-table";
import { fnCrudContext, uiContext } from "../components/provider/context.ts";
import { FN_CRUD_BLANK_COLUMN_KEY, useFnCrud } from "./use/use-fn-crud";
import { DictStore } from "./dict/dict";
import { resolveComputedValue } from "./use/use-compute";
import type { FnCrudOptions, FnCrudPreferences, FnFormDialogOptions, FnTablePageQuery } from "./types";
import { useMerge } from "../components/use/use-merge";
import * as crudPreferences from "./use/use-preferences";
import type { FnCrudExpose } from "../types/index.ts";

const confirmDelete = vi.fn();
const { compute } = useCompute();

const filename = fileURLToPath(new URL("./fn-crud.vue", import.meta.url));
const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
const script = compileScript(descriptor, { id: "fn-crud-test", fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, "utf8") } });
const compiled = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const require = createRequire(import.meta.url);
const module = { exports: {} as any };
const loadDependency = (name: string) => {
  if (
    [
      "./table/fn-table.vue",
      "./table/fn-pagination.vue",
      "./search/fn-search.vue",
      "./tabs/index.vue",
      "./heading/fn-heading.vue",
      "../components/button/fn-button.vue",
      "./actionbar/fn-actionbar.vue",
      "./toolbar/fn-toolbar.vue",
      "./toolbar/fn-column-settings.vue",
      "./form/fn-form-dialog.vue",
      "../components/render/fn-render.ts",
    ].includes(name)
  )
    return {};
  if (name === "../components/selection/fn-checkbox.vue") return { default: { name: "FnCheckbox" } };
  if (name === "../components/selection/fn-radio.vue") return { default: { name: "FnRadio" } };
  if (name === "../use/use-compute") return { isFnComputeValue, useCompute };
  if (name === "../components/provider/context.ts")
    return {
      fnCrudSearchKey: "search",
      fnCrudFontSizeKey: "crud-font-size",
      fnCrudContext,
      uiContext,
    };
  if (name === "./use/use-crud-props.tsx") return crudUse;
  if (name === "./use/use-table") return tableUse;
  if (name === "./use/use-preferences") return crudPreferences;
  if (name === "./use-fn-crud.ts") return { FN_CRUD_BLANK_COLUMN_KEY };
  if (name === "../components/use/use-merge") return { useMerge };
  if (name === "./table/row-key.ts") return { getFnTableRowKey };
  if (name === "../components/overlay/dialog.ts") return { model: { confirm: confirmDelete } };
  if (name === "ant-design-vue") return { notification: { success: vi.fn(), error: vi.fn() } };
  return require(name);
};
new Function("require", "module", "exports", compiled.outputText)(loadDependency, module, module.exports);

it("FnCrud 通过计算 props 绑定内置子组件并将按钮渲染交给对应组件", () => {
  const template = descriptor.template?.content ?? "";
  const actionbar = parse(readFileSync(new URL("./actionbar/fn-actionbar.vue", import.meta.url), "utf8")).descriptor.template?.content ?? "";
  const toolbar = parse(readFileSync(new URL("./toolbar/fn-toolbar.vue", import.meta.url), "utf8")).descriptor.template?.content ?? "";

  expect(template).toContain("<FnHeading v-if=\"(col.type === 'header' || col.type === 'heading') && headingProps.show !== false\" v-bind=\"headingProps\" />");
  expect(template).toContain('<FnTabs v-else-if="col.type === \'tabs\' && tabsProps.show !== false" v-bind="tabsProps" />');
  expect(template).toContain('<FnSearch v-else-if="col.type === \'search\' && searchProps.show !== false" v-bind="searchProps" />');
  expect(template).toContain('<FnActionbar v-else-if="col.type === \'actionbar\' && actionbarProps.show !== false" v-bind="actionbarProps">');
  expect(template).toContain('<FnToolbar v-else-if="col.type === \'toolbar\' && toolbarProps.show !== false" v-bind="toolbarProps"');
  expect(template).toContain('<div class="fn-crud-body">');
  expect(template).toContain('<FnRender v-if="tableRenderProps.show" v-bind="tableRenderProps" />');
  expect(template).toContain('<FnTable v-else-if="tableProps.show !== false" v-bind="tableProps" />');
  expect(template).not.toMatch(/<FnButton\s+v-for=/);
  expect(template).not.toContain("<FnColumnSettings");
  expect(template).not.toContain('<slot name="header"');
  expect(template).not.toContain('<slot name="search"');
  expect(template).not.toContain("#bodyBottom");
  expect(actionbar).toMatch(/<FnButton\s+v-for="\(button, key\) in buttons"/);
  expect(toolbar).toMatch(/<FnButton\s+v-for="\(button, key\) in buttons"/);
  expect(toolbar).toContain('<FnColumnSettings v-bind="columnSettingsProps" />');
  expect(toolbar).not.toContain("#bodyBottom");
});

it("FnCrud 将 header 和 bodyBottom render 放入对应子组件的 slots props", () => {
  const header = vi.fn();
  const bodyBottom = vi.fn();
  const table = vi.fn();
  const setup = module.exports.default.setup(
    { columns: {}, request: { pageRequest: vi.fn() }, slots: { default: table, header, bodyBottom } },
    { emit: () => {}, expose: () => {} },
  );

  expect(setup.headingProps.value.slots.default).toBe(header);
  expect(setup.toolbarProps.value.columnSettingsProps.slots.bodyBottom).toBe(bodyBottom);
  expect(setup.tableRenderProps.value.show).toBe(true);
  setup.tableRenderProps.value.render(setup.tableProps.value);
  expect(table).toHaveBeenCalledWith(expect.objectContaining({ data: [], columns: {}, sort: { prop: "", asc: true } }));
});

it("FnCrud 将 provider 公共配置与显式 props 深度合并", () => {
  fnCrudContext.configure({ commonOptions: () => ({ columns: { commonOnly: { key: "commonOnly", title: "公共列" } }, pagination: { pageSize: 20, showQuickJumper: true } }) });
  const state = reactive({ columns: { localOnly: { key: "localOnly", title: "本地列" } }, request: { pageRequest: vi.fn() }, pagination: { pageSize: 50 } }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });

  expect(setup.paginationProps.value).toMatchObject({ pageSize: 50, showQuickJumper: true });
  expect(setup.table.tableProps.value.columns).toMatchObject({
    __fn_blank_column: { key: "__fn_blank_column", title: "", cell: { width: "auto", resizable: false, setting: { show: false } } },
    commonOnly: { key: "commonOnly", title: "公共列" },
    localOnly: { key: "localOnly", title: "本地列" },
  });
  expect(setup.table.page.pageSize).toBe(50);
  fnCrudContext.configure({ commonOptions: () => ({}) });
});

it("FnCrud 深度合并公共与新增表单配置后交给 FnFormDialog，并提供默认提交请求", async () => {
  const title = compute(({ form }) => `公共:${form?.name}`);
  const common = { width: 500, dialog: { title, footer: false, buttons: { cancel: { show: false } } } };
  const specific = { width: 640, dialog: { title: "新增", buttons: { confirm: { text: "创建" } } } };
  const addRequest = vi.fn(async () => undefined);
  const pageRequest = vi.fn(async () => ({ records: [], total: 0 }));
  let exposed!: FnCrudExpose;
  const setup = module.exports.default.setup(
    {
      columns: {},
      form: common,
      addForm: specific,
      request: { pageRequest, addRequest },
    },
    { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) },
  );
  const open = vi.fn(async (..._args: any[]) => undefined);
  setup.FnFormDialogRef.value = { open };
  pageRequest.mockClear();

  await exposed.form.openAddForm();

  const [options] = open.mock.calls[0];
  expect(options).toMatchObject({ mode: "add", columns: {} });
  expect(options).toMatchObject({
    mode: "add",
    width: 640,
    dialog: { title: "新增", footer: false, buttons: { cancel: { show: false }, confirm: { text: "创建" } } },
  });
  expect(options.dialog.title).toBe("新增");

  const form = { name: "certd" };
  await options.onSubmit({ form });
  expect(addRequest).toHaveBeenCalledWith(form);
  expect(pageRequest).toHaveBeenCalledOnce();
});

it("FnCrud 允许表单配置覆盖默认提交请求", async () => {
  const onSubmit = vi.fn(async () => undefined);
  const addRequest = vi.fn(async () => undefined);
  let exposed!: FnCrudExpose;
  const setup = module.exports.default.setup(
    {
      columns: {},
      addForm: { onSubmit },
      request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })), addRequest },
    },
    { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) },
  );
  const open = vi.fn(async (..._args: any[]) => undefined);
  setup.FnFormDialogRef.value = { open };

  await exposed.form.openAddForm();

  expect(open.mock.calls[0][0].onSubmit).toBe(onSubmit);
  await open.mock.calls[0][0].onSubmit({ form: { name: "certd" } });
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(addRequest).not.toHaveBeenCalled();
});

it("字段类型更新表格、搜索和 Tabs，表单在下次打开时使用新配置", async () => {
  const getDataFunc = vi.fn(async () => [{ key: "active", text: "生效中" }]);
  const dict = new DictStore({ value: "key", label: "text", getDataFunc, immediate: false });
  const activeType = ref<string | undefined>("dict-select");
  const state = reactive<FnCrudOptions>({
    columns: { status: { key: "status", title: "状态", type: activeType, dict, cell: { width: 90 } } },
    tabs: { refCol: "status" },
    request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) },
  });
  useFnCrud({ state });
  let exposed!: FnCrudExpose;
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) });
  const open = vi.fn(async (_options: FnFormDialogOptions) => undefined);
  setup.FnFormDialogRef.value = { open };
  setup.searchForm.status = "active";
  await setup.preferences.initializePreferences();
  setup.preferences.saveColumnWidth({ key: "status", width: 140 });

  expect(setup.tableProps.value.columns.status.cell.component.options).toBe(dict.getOptions());
  expect(setup.tabsProps.value.tabs).toEqual([]);
  const search = () => resolveComputedValue(setup.searchProps.value.columns.status, { type: "search" });
  expect(search()).toMatchObject({ component: { clearable: true } });
  await exposed.form.openAddForm();
  const initial = open.mock.calls[0][0];
  await dict.__fetch();
  expect(getDataFunc).toHaveBeenCalledOnce();
  expect(setup.tabsProps.value.tabs).toMatchObject([
    { value: "", label: "全部" },
    { value: "active", label: "生效中" },
  ]);
  expect(search()).toMatchObject({ component: { options: [{ value: "active", label: "生效中" }] } });
  const initialFormColumn = () => resolveComputedValue(initial.columns.status, { type: "form" });
  expect(initialFormColumn()).toMatchObject({ component: { options: [{ value: "active", label: "生效中" }] } });

  activeType.value = "text";
  expect(setup.tableProps.value.columns.status.cell).toEqual({ width: 140 });
  expect(setup.tabsProps.value.tabs).toEqual([]);
  expect(search()).not.toHaveProperty("component.options");
  expect(exposed.search.getSearchForm()).toEqual({ status: "active" });
  expect(initialFormColumn()).toHaveProperty("component.options");

  await exposed.form.openEditForm({ status: "active" });
  const edit = open.mock.calls[1][0];
  expect(resolveComputedValue(edit.columns.status, { type: "form" })).not.toHaveProperty("component.options");
  state.columns.status.type = undefined;
  expect(search()).toBeUndefined();
  await exposed.form.openAddForm();
  expect(open.mock.calls[2][0].columns.status).toBeUndefined();
});

it("外部页码更新和越界修正都使用同一份分页状态", async () => {
  const pageRequest = vi.fn(async (_query: FnTablePageQuery) => ({ records: [], total: 12 }));
  const state = reactive({ columns: {}, request: { pageRequest }, pagination: { current: 1, pageSize: 10 } });
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  state.pagination.current = 3;
  await setup.table.refresh();
  expect(pageRequest.mock.calls.map(([query]) => query.page.offset)).toEqual([20, 10]);
  expect(state.pagination.current).toBe(2);
  expect(setup.paginationProps.value.current).toBe(2);
});

it("偏好恢复期间忽略写入，恢复后通过实例切换生效的密度", async () => {
  let finishLoad!: (value: FnCrudPreferences) => void;
  const pending = new Promise<FnCrudPreferences>((resolve) => {
    finishLoad = resolve;
  });
  const set = vi.fn();
  const state = reactive({
    columns: { name: { key: "name", title: "名称" } },
    request: { pageRequest: vi.fn() },
    preferenceStorage: { get: () => pending, set },
  });
  useFnCrud({ state });
  let exposed!: FnCrudExpose;
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) });
  const load = setup.preferences.initializePreferences();
  setup.preferences.changeDensity("compact");
  setup.preferences.saveColumnWidth({ key: "name", width: 230 });
  setup.preferences.setPageSize(25);
  expect(setup.preferences.savedPreferences.value).toEqual({ columns: {} });
  expect(setup.tableProps.value.columnResizeDisabled).toBe(true);
  expect(setup.paginationProps.value.sizeChangerDisabled).toBe(true);
  finishLoad({ columns: {}, density: "compact" });
  await load;
  exposed.table.toggleDensity();
  await vi.waitFor(() => expect(set).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ density: "comfort" })));
  expect(setup.density.value).toBe("comfort");
});

it("table.turnPage 使用当前搜索和排序条件并请求指定分页", async () => {
  const pageRequest = vi.fn(async () => ({ records: [], total: 100 }));
  const onUpdateCurrent = vi.fn();
  const state = reactive({ columns: {}, request: { pageRequest }, pagination: { current: 1, pageSize: 10, "onUpdate:current": onUpdateCurrent } });
  useFnCrud({ state });
  let exposed!: FnCrudExpose;
  const setup = module.exports.default.setup(
    state,
    { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) },
  );
  setup.searchForm.keyword = "cert";
  setup.table.sort.value = { prop: "id", asc: false };
  await setup.preferences.initializePreferences();

  await exposed.table.turnPage({ current: 3, pageSize: 20 });

  expect(pageRequest).toHaveBeenCalledWith({
    page: { offset: 40, limit: 20 },
    query: { keyword: "cert" },
    sort: { prop: "id", asc: false },
  });
  expect(onUpdateCurrent).toHaveBeenCalledWith(3);
  expect(Object.keys(exposed)).toEqual(["search", "form", "table"]);
});

it("表头筛选写回搜索表单并从第一页查询，重置仅清除对应字段", async () => {
  const pageRequest = vi.fn(async () => ({ records: [], total: 0 }));
  const onFilterChange = vi.fn();
  const state = reactive({ columns: {}, request: { pageRequest }, pagination: { current: 3 }, table: { onFilterChange } });
  useFnCrud({ state });
  const setup = module.exports.default.setup(
    state,
    { emit: () => {}, expose: () => {} },
  );
  setup.searchForm.name = "证书";
  const change = { key: "status", values: ["运行中", "已暂停"] };
  setup.tableProps.value.onFilterChange(change);
  await vi.waitFor(() => expect(pageRequest).toHaveBeenCalledOnce());

  expect(setup.tableProps.value.filterValues).toBe(setup.searchForm);
  expect(pageRequest).toHaveBeenLastCalledWith({ page: { offset: 0, limit: 10 }, query: { name: "证书", status: change.values }, sort: undefined });
  expect(onFilterChange).toHaveBeenCalledWith(change);

  setup.tableProps.value.onFilterChange({ key: "status", values: [] });
  await vi.waitFor(() => expect(pageRequest).toHaveBeenCalledTimes(2));
  expect(setup.searchForm).toEqual({ name: "证书" });
  expect(pageRequest).toHaveBeenLastCalledWith({ page: { offset: 0, limit: 10 }, query: { name: "证书" }, sort: undefined });
});

it("取消排序后 pageRequest 不再接收排序参数", async () => {
  const pageRequest = vi.fn(async () => ({ records: [], total: 0 }));
  const setup = module.exports.default.setup({ columns: {}, request: { pageRequest } }, { emit: () => {}, expose: () => {} });

  setup.table.changeSort({ prop: "", asc: true });
  await vi.waitFor(() => expect(pageRequest).toHaveBeenLastCalledWith({ page: { offset: 0, limit: 10 }, query: {}, sort: undefined }));
});

it("搜索重置当前页时发出 current 更新", () => {
  const onUpdateCurrent = vi.fn();
  const setup = module.exports.default.setup(
    { columns: {}, request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) }, pagination: { current: 3, "onUpdate:current": onUpdateCurrent } },
    { emit: () => {}, expose: () => {} },
  );

  setup.table.applySearch();

  expect(onUpdateCurrent).toHaveBeenCalledWith(1);
});

it("FnCrud 维护跨页选择并从 table expose 提供选择操作", () => {
  const rows = [{ id: 12 }, { id: 13 }];
  const onChange = vi.fn();
  let exposed!: FnCrudExpose;
  const state = reactive({ columns: {}, request: { pageRequest: vi.fn() }, rowSelect: { crossPage: true, onChange } }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) });
  setup.table.data.value = rows;

  setup.table.changeSelection({ type: "page", selected: true });

  expect(exposed.table.getSelectedRowKeys()).toEqual(["12", "13"]);
  expect(onChange).toHaveBeenCalledWith(["12", "13"]);

  setup.table.data.value = [{ id: 20 }];
  setup.table.syncSelectionForRows(setup.table.data.value);

  expect(exposed.table.getSelectedRowKeys()).toEqual(["12", "13"]);

  setup.table.changeSelection({ type: "row", row: setup.table.data.value[0], index: 0, selected: true });
  expect(exposed.table.getSelectedRowKeys()).toEqual(["12", "13", "20"]);

  setup.table.clearSelectedRowKeys();

  expect(exposed.table.getSelectedRowKeys()).toEqual([]);
});

it("行选择作为 table.columns 的普通 render 列生成", () => {
  const setup = module.exports.default.setup(
    {
      columns: {},
      request: { pageRequest: vi.fn() },
      rowSelect: { type: "multiple", selectedRowKeys: [] },
    },
    { emit: () => {}, expose: () => {} },
  );
  const column = setup.table.tableProps.value.columns.__fn_selection_column;
  const rendered = column.cell.render({ type: "row", row: { id: 1 }, form: { id: 1 }, index: 0 });

  expect(column.cell).toMatchObject({ width: 56, resizable: false });
  expect(column.cell.fixed).toBeUndefined();
  expect(rendered.props).toMatchObject({ modelValue: false, text: "选择第 1 条记录" });
});

it("FnCrud 通过 rowSelect.show 切换选择列并保留已选行", () => {
  const show = ref(false);
  const state = reactive({
    columns: {},
    request: { pageRequest: vi.fn() },
    rowSelect: { show, selectedRowKeys: ["12"] },
  });
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  setup.table.data.value = [{ id: 12 }];

  expect(setup.table.tableProps.value.columns).not.toHaveProperty("__fn_selection_column");
  expect(setup.actionbarProps.value.buttons.batch.show).toBe(false);
  expect(setup.getSelectedRowKeys()).toEqual(["12"]);

  show.value = true;
  const column = setup.table.tableProps.value.columns.__fn_selection_column;
  const row = setup.table.data.value[0];
  expect(column.cell.render({ type: "row", row, form: row, index: 0 }).props.modelValue).toBe(true);
});

it("FnCrud 通过 onChange 将用户选择写回 crudState.rowSelect.selectedRowKeys", () => {
  const onChange = vi.fn();
  const state = reactive({
    columns: {},
    request: { pageRequest: vi.fn() },
    rowSelect: { crossPage: true, selectedRowKeys: ["12"], onChange },
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  setup.table.data.value = [{ id: 12 }, { id: 13 }];

  setup.table.changeSelection({ type: "row", row: setup.table.data.value[1], index: 1, selected: true });

  expect(state.rowSelect.selectedRowKeys).toEqual(["12", "13"]);
  expect(onChange).toHaveBeenCalledWith(["12", "13"]);
});

it("FnCrud 通过 onChange 清理当前页不存在的选择", () => {
  const onChange = vi.fn();
  const state = reactive({
    columns: {},
    request: { pageRequest: vi.fn() },
    rowSelect: { selectedRowKeys: ["12", "13"], onChange },
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  setup.table.data.value = [{ id: 12 }];

  setup.table.syncSelectionForRows(setup.table.data.value);

  expect(state.rowSelect.selectedRowKeys).toEqual(["12"]);
  expect(onChange).toHaveBeenCalledWith(["12"]);
});

it("actionbar 批量删除确认后按全部选中 keys 删除、清空选择并刷新", async () => {
  confirmDelete.mockReset().mockResolvedValue(undefined);
  const delRequest = vi.fn(async () => undefined);
  const batchDelRequest = vi.fn(async () => undefined);
  const pageRequest = vi.fn(async () => ({ records: [], total: 0 }));
  const state = reactive({
    columns: {},
    request: { pageRequest, delRequest, batchDelRequest },
    rowSelect: { crossPage: true, selectedRowKeys: [12, 13] },
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  setup.table.data.value = [{ id: 12 }];

  expect(setup.actionbarProps.value.buttons.batch.show).toBe(true);
  expect(setup.actionbarProps.value.buttons.batch.items[0].click).toBeUndefined();
  setup.handleActionbarSelect("batch", "delete");

  expect(confirmDelete).toHaveBeenCalledWith(
    expect.objectContaining({
      title: "确认批量删除",
      body: expect.any(Function),
    }),
  );
  const options = confirmDelete.mock.calls[0][0];
  await options.buttons.confirm.click();

  expect(batchDelRequest.mock.calls).toEqual([[["12", "13"]]]);
  expect(delRequest).not.toHaveBeenCalled();
  expect(setup.getSelectedRowKeys()).toEqual([]);
  expect(pageRequest).toHaveBeenCalledTimes(1);
});

it("FnCrud 保留带 computed 文案的用户 actionbar 按钮", () => {
  const click = vi.fn();
  const label = ref("禁用数量输入");
  const state = reactive({
    columns: {},
    request: { pageRequest: vi.fn() },
    actionbar: { buttons: { toggleQuantity: { text: computed(() => label.value), order: 10, click } } },
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });

  expect(setup.actionbarProps.value.buttons.toggleQuantity).toMatchObject({ text: "禁用数量输入", order: 10, click });
  label.value = "启用数量输入";
  expect(setup.actionbarProps.value.buttons.toggleQuantity.text).toBe("启用数量输入");
});

it("批量选择复用行索引，不重复查找行位置", () => {
  const setup = module.exports.default.setup({ columns: {}, request: { pageRequest: vi.fn() }, rowSelect: {} }, { emit: () => {}, expose: () => {} });
  setup.table.data.value = [{ id: 12 }, { id: 13 }];
  const indexOf = vi.spyOn(setup.table.data.value, "indexOf");

  setup.table.changeSelection({ type: "page", selected: true });

  expect(indexOf).not.toHaveBeenCalled();
});

it("FnCrud 把 rowHandle 组合进 FnTable columns", () => {
  const state = reactive({
    columns: { name: { key: "name", title: "名称" } },
    rowHandle: { width: 180, order: 5, buttons: {} },
    request: { pageRequest: vi.fn() },
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });

  expect(setup.table.tableProps.value.columns).toMatchObject({
    name: { key: "name", title: "名称" },
    __fn_blank_column: { key: "__fn_blank_column", title: "", cell: { width: "auto", order: 5, resizable: false } },
    rowHandle: { key: "rowHandle", title: "操作", cell: { width: 180, fixed: "right", order: 5 } },
  });
  expect(Object.keys(setup.table.tableProps.value.columns).indexOf("__fn_blank_column")).toBeLessThan(Object.keys(setup.table.tableProps.value.columns).indexOf("rowHandle"));
  expect(setup.table.tableProps.value).not.toHaveProperty("rowHandle");
  expect(setup.table.tableProps.value).not.toHaveProperty("rowSelect");
  expect(setup.table.tableProps.value).not.toHaveProperty("selectedRowKeys");
  expect(setup.table.columnSettingsColumns.value.map((column: { key: string }) => column.key)).not.toContain("rowHandle");
  expect(setup.table.columnSettingsColumns.value.map((column: { key: string }) => column.key)).not.toContain("__fn_blank_column");
});

it("FnCrud 默认使用 comfort 密度和统一字号并将工具栏放在搜索栏右侧", () => {
  const setup = module.exports.default.setup({ columns: {}, request: { pageRequest: vi.fn() } }, { emit: () => {}, expose: () => {} });

  expect(setup.size.value).toBe(13);
  expect(setup.crudStyle.value).toEqual({ "--fn-crud-font-size": "13px", "--fn-tag-font-size": "12px" });
  expect(setup.table.size.value).toBe(13);
  expect(setup.table.density.value).toBe("comfort");
  expect(setup.layoutProps.value.map((row: any) => row.cols.map((col: any) => col.type))).toEqual([["header"], ["actionbar", "tabs", "search", "toolbar"]]);
  expect(setup.layoutProps.value[1].cols[1].style).toEqual({ flex: 1 });
});

it("FnCrud 从 crudOptions 读取统一字号和密度并传给 FnTable", async () => {
  const crudState = reactive({ size: 12, density: "comfort" as "comfort" | "compact", columns: {}, request: { pageRequest: vi.fn() } }) as any;
  useFnCrud({ state: crudState as any });
  const setup = module.exports.default.setup(crudState, { emit: () => {}, expose: () => {} });

  expect(setup.size.value).toBe(12);
  expect(setup.crudStyle.value).toEqual({ "--fn-crud-font-size": "12px", "--fn-tag-font-size": "11px" });
  expect(setup.table.size.value).toBe(12);
  expect(setup.table.density.value).toBe("comfort");
  crudState.density = "compact";
  expect(setup.table.density.value).toBe("compact");
  crudState.size = 16;
  expect(setup.size.value).toBe(16);
  expect(setup.crudStyle.value).toEqual({ "--fn-crud-font-size": "16px", "--fn-tag-font-size": "15px" });
  expect(setup.table.size.value).toBe(16);
  crudState.density = "comfort";
  await setup.preferences.initializePreferences();
  setup.toolbarProps.value.onToggleDensity();
  expect(setup.table.size.value).toBe(16);
  expect(setup.table.density.value).toBe("compact");
  expect(crudState.density).toBe("compact");
  expect(crudState.table).not.toHaveProperty("size");
  expect(crudState.table).not.toHaveProperty("density");
});

it("页面加载先读取远程偏好，再用已保存的 pageSize 请求列表", async () => {
  const preferences = {
    columns: { name: { order: 0, show: false, fixed: null, width: 180 } },
    pageSize: 50,
    density: "compact" as const,
  };
  const get = vi.fn(async () => preferences);
  const set = vi.fn(async () => undefined);
  const pageRequest = vi.fn(async () => ({ records: [], total: 0 }));
  let exposed!: FnCrudExpose;
  const crudState = reactive({
    columns: { name: { key: "name", title: "名称", cell: { width: 120 } } },
    request: { pageRequest },
    id: "remote-pref-test",
    preferenceStorage: { get, set },
    table: {},
  }) as any;
  useFnCrud({ state: crudState as any });
  const setup = module.exports.default.setup(crudState, { emit: () => {}, expose: (value: FnCrudExpose) => (exposed = value) });

  await setup.preferences.initializePreferences();
  await setup.table.refresh();

  expect(get).toHaveBeenCalledWith("fn-crud:remote-pref-test");
  expect(setup.table.page.pageSize).toBe(50);
  expect(setup.table.density.value).toBe("compact");
  expect(crudState.density).toBeUndefined();
  expect(crudState.columns.name.cell.width).toBe(120);
  expect(setup.table.tableProps.value.columns.name).toMatchObject({ show: false, cell: { width: 180 } });
  expect(setup.preferences.savedPreferences.value.columns.name).toMatchObject({ show: false, width: 180 });
  expect(pageRequest).toHaveBeenCalledWith({ page: { offset: 0, limit: 50 }, query: {}, sort: undefined });
  expect(exposed).toBeDefined();
});

it("载入用户列偏好优先覆盖开发者配置，并忽略已删除列", async () => {
  const preferenceStorage = {
    get: vi.fn(async () => ({
      columns: {
        deleted: { order: 0, show: true },
        explicit: { order: 1, show: false },
        locked: { order: 2, show: false, fixed: "left" as const },
        movable: { order: 3, show: false },
      },
      pageSize: 10,
      density: "comfort" as const,
    })),
    set: vi.fn(),
  };
  const state = reactive({
    columns: {
      explicit: { key: "explicit", title: "显式列", show: true, cell: { order: 0 } },
      locked: { key: "locked", title: "禁用列", cell: { order: 1, setting: { disabled: true } } },
      movable: { key: "movable", title: "可设置列", cell: { order: 2 } },
    },
    request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) },
    preferenceStorage,
    table: {},
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });

  await setup.preferences.initializePreferences();
  await setup.table.refresh();

  expect(state.columns.explicit.show).toBe(true);
  expect(state.columns.locked.cell).toMatchObject({ order: 1, setting: { disabled: true } });
  expect(state.columns.movable.show).toBeUndefined();
  expect(setup.preferences.savedPreferences.value.columns).not.toHaveProperty("deleted");
  expect(setup.preferences.savedPreferences.value.columns.explicit).toMatchObject({ show: false, order: 1 });
  expect(setup.preferences.savedPreferences.value.columns.locked).toMatchObject({ show: false, fixed: "left", order: 2 });
  expect(setup.preferences.savedPreferences.value.columns.movable).toMatchObject({ show: false });
  expect(setup.table.tableProps.value.columns.explicit.show).toBe(false);
  expect(setup.table.tableProps.value.columns.movable.show).toBe(false);
});

it("FnCrud 内部保存列设置覆盖并在还原时回到开发者配置", async () => {
  const state = reactive({
    columns: {
      name: { key: "name", title: "名称", show: true, cell: { width: 120, order: 0 } },
      status: { key: "status", title: "状态", cell: { width: 90, order: 1 } },
    },
    request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) },
    table: {},
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });

  await setup.preferences.initializePreferences();
  setup.preferences.updateColumnSettings([
    { key: "status", title: "状态", show: false, fixed: "right" },
    { key: "name", title: "名称", show: false },
  ]);
  setup.preferences.saveColumnWidth({ key: "name", width: 180 });

  expect(state.columns.name).toMatchObject({ show: true, cell: { width: 120, order: 0 } });
  expect(state.columns.status.cell).toMatchObject({ width: 90, order: 1 });
  expect(setup.table.tableProps.value.columns.name.cell.width).toBe(180);
  expect(setup.table.tableProps.value.columns.status).toMatchObject({ show: false, cell: { fixed: "right" } });
  expect(setup.preferences.savedPreferences.value.columns.name.width).toBe(180);

  setup.preferences.resetColumnSettings();

  expect(setup.preferences.savedPreferences.value.columns).toEqual({});
  expect(setup.table.tableProps.value.columns.name.cell.width).toBe(120);
  expect(setup.table.tableProps.value.columns.status).toMatchObject({ cell: { width: 90, order: 1 } });
});

it("载入等同开发者默认值的旧偏好时不保留宽度覆盖", async () => {
  const state = reactive({
    columns: { id: { key: "id", title: "编号", cell: { width: 100, order: 0 } } },
    request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) },
    preferenceStorage: {
      get: vi.fn(async () => ({ columns: { id: { order: 0, show: true, fixed: null, width: 100 } }, pageSize: 10, density: "comfort" as const })),
      set: vi.fn(),
    },
    table: {},
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });

  await setup.preferences.initializePreferences();
  await setup.table.refresh();

  expect(setup.preferences.savedPreferences.value.columns).toEqual({});
  expect(setup.table.tableProps.value.columns.id.cell.width).toBe(100);
});

it("pageSize 和 density 通过偏好覆盖生效，并在用户更新时回调且存储", async () => {
  const set = vi.fn();
  const onUpdatePageSize = vi.fn();
  const onUpdateDensity = vi.fn();
  const state = reactive({
    columns: {},
    request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) },
    id: "update-pref-test",
    preferenceStorage: { get: vi.fn(async () => undefined), set },
    pagination: { pageSize: 10, "onUpdate:pageSize": onUpdatePageSize },
    density: "comfort" as const,
    "onUpdate:density": onUpdateDensity,
    table: {},
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  await setup.preferences.initializePreferences();

  expect(setup.paginationProps.value.pageSize).toBe(10);
  expect(setup.table.density.value).toBe("comfort");
  setup.preferences.changeDensity("compact");
  expect(onUpdateDensity).toHaveBeenCalledWith("compact");
  expect(setup.table.density.value).toBe("compact");

  await setup.table.turnPage({ current: 1, pageSize: 25 });
  expect(onUpdatePageSize).toHaveBeenCalledWith(25);
  expect(setup.paginationProps.value.pageSize).toBe(25);
  await Promise.resolve();
  await Promise.resolve();
  expect(set).toHaveBeenCalledWith("fn-crud:update-pref-test", expect.objectContaining({ pageSize: 25, density: "compact" }));
});

it("用户将 pageSize 和 density 改回开发者默认值时仍保存用户偏好", async () => {
  const set = vi.fn();
  const state = reactive({
    columns: {},
    request: { pageRequest: vi.fn(async () => ({ records: [], total: 0 })) },
    pagination: { pageSize: 10 },
    density: "comfort" as const,
    id: "reset-pref-test",
    preferenceStorage: { get: async () => undefined, set },
    table: {},
  }) as any;
  useFnCrud({ state });
  const setup = module.exports.default.setup(state, { emit: () => {}, expose: () => {} });
  await setup.preferences.initializePreferences();
  setup.preferences.changeDensity("compact");
  setup.preferences.changeDensity("comfort");

  await setup.table.turnPage({ current: 1, pageSize: 25 });
  await setup.table.turnPage({ current: 1, pageSize: 10 });

  await vi.waitFor(() => {
    expect(set).toHaveBeenLastCalledWith("fn-crud:reset-pref-test", { columns: {}, density: "comfort", pageSize: 10 });
  });
});
