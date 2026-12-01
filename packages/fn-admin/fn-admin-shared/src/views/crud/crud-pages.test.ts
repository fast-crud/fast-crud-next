import { describe, expect, it } from "vitest";
import { compileScript, parse } from "vue/compiler-sfc";
import "@fast-crud/fn-admin-shared/mock";
import { createCrudApi } from "../../service/crud-api";

const query = { page: { offset: 0, limit: 55 }, query: {} };

const demoApis = [
  "basis/sorting",
  "basis/quick-search",
  "feature/fixed-columns",
  "feature/column-preferences",
  "feature/single-selection",
  "feature/row-actions",
  "feature/compact-pagination",
  "feature/header-filters",
  "form/modes",
  "form/validation",
];

const basicApi = createCrudApi("FnAdminBasic");
const computeApi = createCrudApi("FnAdminCompute");
const requestMockApi = createCrudApi("FnAdminRequestMock");
const credentialsApi = createCrudApi("FnAdminCredentials");
const selectionApi = createCrudApi<{ id: number }>("FnAdminChangeRequests");
const conditionalApi = createCrudApi("FnAdminRotations");
const formSlotsApi = createCrudApi("FnAdminFormSlots");

const demoSources = import.meta.glob<string>("./*/*/index.vue", { query: "?raw", import: "default" });

it.each(demoApis)("renders FnCrud directly inside the page container for %s", async (path) => {
  const source = await demoSources[`./${path}/index.vue`]();
  const { descriptor } = parse(source);
  const page = descriptor.template?.ast?.children[0];
  const childTags = page && "tag" in page ? page.children.map((child) => ("tag" in child ? child.tag : undefined)) : [];

  expect(childTags).toContain("FnCrud");
});

it.each(Object.keys(demoSources))("%s 将 ID 显示为第一列数据列并在表单中隐藏", async (filename) => {
  const source = await demoSources[filename]();
  const columnBlocks = source.split(/^  columns: \{\r?\n/m).slice(1);
  expect(columnBlocks.length).toBeGreaterThan(0);
  for (const columns of columnBlocks) {
    expect(columns).toMatch(/^    id: \{ key: "id", title: "ID", form: \{ show: false \}, .*cell: \{ order: 0,/);
  }
});

it.each(Object.keys(demoSources))("%s 使用单个 script setup 并可编译", async (filename) => {
  const { descriptor, errors } = parse(await demoSources[filename](), { filename });
  expect(errors).toEqual([]);
  expect(descriptor.script).toBeNull();
  expect(descriptor.scriptSetup?.lang).toBe("tsx");
  expect(() => compileScript(descriptor, { id: filename })).not.toThrow();
});

it.each([
  "FnAdminDemoSorting",
  "FnAdminDemoQuickSearch",
  "FnAdminDemoFixedColumns",
  "FnAdminDemoColumnPreferences",
  "FnAdminDemoSingleSelection",
  "FnAdminDemoRowActions",
  "FnAdminDemoCompactPagination",
  "FnAdminDemoHeaderFilters",
  "FnAdminDemoFormModes",
  "FnAdminDemoFormValidation",
])("serves records for %s", async (name) => {
  const result = await createCrudApi(name).pageRequest({ ...query, page: { offset: 0, limit: 5 } });
  expect(result.total).toBe(55);
  expect(result.records).toHaveLength(5);
});

describe("Shared CRUD page mocks", () => {
  it("大表格通过共享请求层分页和按行号查询", async () => {
    const api = createCrudApi<{ id: number; value99: string }>("FnAdminDemoLargeTable");
    const result = await api.pageRequest({ page: { offset: 20, limit: 2 }, query: {} });
    expect(result.total).toBe(300);
    expect(result.records.map((row) => row.id)).toEqual([21, 22]);
    const filtered = await api.pageRequest({ page: { offset: 0, limit: 2 }, query: { id: " 300 " } });
    expect(filtered.total).toBe(1);
    expect(filtered.records[0]).toMatchObject({ id: 300, value99: "300-99" });
  });

  it("registers each categorized page mock and serves its page endpoint", async () => {
    const results = await Promise.all([
      basicApi.pageRequest(query),
      computeApi.pageRequest(query),
      requestMockApi.pageRequest(query),
      credentialsApi.pageRequest(query),
      selectionApi.pageRequest(query),
      conditionalApi.pageRequest(query),
      formSlotsApi.pageRequest(query),
    ]);

    expect(results.map((result) => result.total)).toEqual([55, 55, 55, 55, 55, 55, 55]);
    expect(results.every((result) => result.records.length === 55)).toBe(true);
  });

  it("returns dictionary tab counts and publishes selected change requests", async () => {
    const credentials = await credentialsApi.pageRequest(query);
    expect(credentials.tabsCounts).toEqual({ active: 33, review: 11, disabled: 11, "": 55 });

    const pending = await selectionApi.pageRequest({ ...query, query: { status: "待发布" } });
    await selectionApi.custom("publish", { ids: [pending.records[0].id] });
    const published = await selectionApi.pageRequest({ ...query, query: { status: "已发布" } });
    expect(published.total).toBe(1);
  });
});
