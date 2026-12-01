import { describe, expect, it, vi } from "vitest";
import { reactive, ref } from "vue";
import { createRowSelectionColumn, useActionbarProps, usePaginationProps, useResolvedColumns, useRowHandleProps, useSearchProps, useTabsProps } from "./use-crud-props";
import { isFnComputeValue, useCompute } from "./use-compute";
import type { FnCrudOptions, FnRowContext } from "../../types/index";

const { compute } = useCompute();

it("fills omitted column keys and preserves explicit keys", () => {
  const name = { title: "名称", search: {}, form: { value: "默认名称" } };
  const props: FnCrudOptions = {
    columns: { name, alias: { key: "profile.name", title: "别名" } },
    request: { pageRequest: async () => ({ records: [], total: 0 }) },
  };
  const columns = useResolvedColumns(props);

  expect(columns.value).toMatchObject({
    name: { ...name, key: "name" },
    alias: { key: "profile.name" },
  });
  expect(name).not.toHaveProperty("key");
});

describe("useTabsProps", () => {
  it("treats unloaded dictionary options as an empty list", () => {
    const props = {
      columns: {
        status: { key: "status", title: "状态", cell: { component: { options: ref(undefined) } } },
      },
      request: { pageRequest: async () => ({ records: [], total: 0 }) },
      tabs: { refCol: "status" },
    } as unknown as FnCrudOptions;

    const result = useTabsProps(props, useResolvedColumns(props), {}, ref({}), vi.fn()).value;

    expect(result.tabs).toEqual([]);
    expect(result.slots).toBeUndefined();
  });

  it("passes the tabs visibility option to the component props", () => {
    const props = {
      columns: {},
      request: { pageRequest: async () => ({ records: [], total: 0 }) },
      tabs: { show: false },
    } as unknown as FnCrudOptions;

    expect(useTabsProps(props, useResolvedColumns(props), {}, ref({}), vi.fn()).value.show).toBe(false);
  });
});

it("search props 将调用方和配置中的自定义内容收敛到 default slot", () => {
  const configuredSlot = vi.fn();
  const vueSlot = vi.fn();
  const props = {
    columns: {},
    request: { pageRequest: vi.fn() },
    slots: { search: configuredSlot },
  } as unknown as FnCrudOptions;

  const columns = useResolvedColumns(props);
  expect(useSearchProps(props, columns).value.slots?.default).toBe(configuredSlot);
  expect(useSearchProps(props, columns, vueSlot).value.slots?.default).toBe(vueSlot);
});

it("搜索列覆盖深度合并 component 并在合并后解析叶子 compute", () => {
  const props = {
    columns: {
      name: {
        key: "name",
        title: "名称",
        search: {
          component: { name: "FnInput", props: { clearable: true }, placeholder: "搜索名称" },
        },
      },
    },
    search: {
      columns: {
        name: {
          component: { disabled: compute(({ form }) => form?.locked) },
        },
      },
    },
    request: { pageRequest: vi.fn() },
  } as unknown as FnCrudOptions;

  const searchColumn = useSearchProps(props, useResolvedColumns(props)).value.columns.name;
  const context = { type: "search" as const, form: { locked: true } };

  expect(isFnComputeValue(searchColumn)).toBe(true);
  if (!isFnComputeValue(searchColumn)) return;
  expect(useCompute().resolveComputedValue(searchColumn.computeFn(context), context)).toEqual({
    title: "名称",
    component: { name: "FnInput", props: { clearable: true }, placeholder: "搜索名称", disabled: true },
  });
});

it("从表格字段继承搜索项标题并支持搜索配置覆盖", () => {
  const props: FnCrudOptions = {
    columns: {
      product: { key: "product", title: "套餐" },
      status: { key: "status", title: "状态" },
    },
    search: { columns: { product: {}, status: { title: "套餐状态" } } },
    request: { pageRequest: vi.fn() },
  };
  const searchProps = useSearchProps(props, useResolvedColumns(props)).value;
  const { resolveComputedValue } = useCompute();

  expect(resolveComputedValue(searchProps.columns, { type: "search" })).toMatchObject({
    product: { title: "套餐", component: { placeholder: "套餐" } },
    status: { title: "套餐状态", component: { placeholder: "套餐状态" } },
  });
});

it("动态搜索项默认使用解析后的 title 作为 placeholder", () => {
  const props: FnCrudOptions = {
    columns: {
      status: {
        key: "status",
        title: "状态",
        search: compute(({ form }) => ({ title: form?.searchTitle })),
      },
    },
    request: { pageRequest: vi.fn() },
  };
  const searchProps = useSearchProps(props, useResolvedColumns(props)).value;
  const resolved = useCompute().resolveComputedValue(searchProps.columns, {
    type: "search",
    form: { searchTitle: "运行时状态" },
  });

  expect(resolved.status).toMatchObject({
    title: "运行时状态",
    component: { placeholder: "运行时状态" },
  });
});

it("独立搜索项也使用自身 title 作为默认 placeholder", () => {
  const props: FnCrudOptions = {
    columns: {},
    search: { columns: { owner: { title: "负责人" } } },
    request: { pageRequest: vi.fn() },
  };
  const searchProps = useSearchProps(props, useResolvedColumns(props)).value;
  const resolved = useCompute().resolveComputedValue(searchProps.columns, { type: "search" });

  expect(resolved.owner).toMatchObject({
    title: "负责人",
    component: { placeholder: "负责人" },
  });
});

it("搜索项显式 placeholder 覆盖默认字段标题", () => {
  const props: FnCrudOptions = {
    columns: {
      status: {
        key: "status",
        title: "状态",
        search: { component: { placeholder: "选择状态" } },
      },
    },
    request: { pageRequest: vi.fn() },
  };
  const searchProps = useSearchProps(props, useResolvedColumns(props)).value;
  const resolved = useCompute().resolveComputedValue(searchProps.columns, { type: "search" });

  expect(resolved.status).toMatchObject({ component: { placeholder: "选择状态" } });
});

it("tabs props 在更新事件中写入搜索表单并执行搜索", () => {
  const applySearch = vi.fn();
  const searchForm: Record<string, any> = {};
  const props = {
    columns: { status: { key: "status", title: "状态" } },
    request: { pageRequest: vi.fn() },
    tabs: { refCol: "status" },
  } as unknown as FnCrudOptions;

  const tabs = useTabsProps(props, useResolvedColumns(props), searchForm, ref({}), applySearch).value;
  tabs["onUpdate:modelValue"]("active");

  expect(searchForm.status).toBe("active");
  expect(applySearch).toHaveBeenCalledOnce();
});

it("行操作列通过 render 渲染按钮并把当前 FnRowContext 传给回调", () => {
  const onEdit = vi.fn();
  const props = {
    columns: {},
    request: { pageRequest: async () => ({ records: [], total: 0 }) },
    rowHandle: { buttons: { edit: { text: "编辑", click: onEdit } } },
  } as unknown as FnCrudOptions;
  const context = { type: "row", row: { id: 1 }, form: { id: 1 }, index: 0 } as FnRowContext;
  const rowHandle = useRowHandleProps(props, vi.fn(), vi.fn()).value as any;
  const vnode = rowHandle.render(context);
  const findButton = (children: any): any => {
    if (Array.isArray(children)) {
      return children.map(findButton).find(Boolean);
    }
    if (children && typeof children === "object") {
      if (children.props?.text) return children;
      return findButton(children.children);
    }
    return undefined;
  };
  const button = findButton(vnode.children);

  expect(rowHandle.buttons).toBeUndefined();
  expect(button.props.text).toBe("编辑");
  button.props.click();
  expect(onEdit).toHaveBeenCalledWith(context);
});

it("rowHandle 按钮回调携带配置中的具体行类型", () => {
  const options: FnCrudOptions<{ id: number }> = {
    columns: {},
    rowHandle: {
      buttons: {
        inspect: {
          text: "查看",
          click: (context) => {
            const id: number = context.row.id;
            void id;
          },
        },
      },
    },
    request: { pageRequest: vi.fn() },
  };

  expect(options.rowHandle?.buttons?.inspect).toBeDefined();
});

it("默认行操作按钮和未显式隐藏的自定义按钮保持可见", () => {
  const props = {
    columns: {},
    request: { pageRequest: async () => ({ records: [], total: 0 }), delRequest: async () => undefined },
    rowHandle: { buttons: { inspect: { text: "查看" }, hidden: { text: "隐藏", show: false } } },
    actionbar: { buttons: { custom: { text: "自定义" }, hidden: { text: "隐藏", show: false } } },
  } as unknown as FnCrudOptions;

  const rendered = (useRowHandleProps(props, vi.fn(), vi.fn()).value as any).render({ type: "row", row: {}, form: {}, index: 0 });
  const findButtons = (children: any): any[] => {
    if (Array.isArray(children)) return children.flatMap(findButtons);
    if (children && typeof children === "object") {
      if (children.props?.text) return [children];
      return findButtons(children.children);
    }
    return [];
  };
  const rowButtons = findButtons(rendered.children);
  const actionbarButtons = (useActionbarProps(props, vi.fn(), ref([]), vi.fn()) as any).value.buttons;

  expect(rowButtons.map((button: any) => button.props.show)).toEqual([true, true, true, false]);
  expect(actionbarButtons.custom.show).toBeUndefined();
  expect(actionbarButtons.hidden.show).toBe(false);
});

it("actionbar 按钮按 order 升序排列，未设置 order 的按钮保留在末尾", () => {
  const props = {
    columns: {},
    request: { pageRequest: async () => ({ records: [], total: 0 }) },
    actionbar: {
      buttons: {
        later: { text: "后置", order: 20 },
        defaultOrder: { text: "默认顺序" },
        earlier: { text: "前置", order: 10 },
      },
    },
  } as unknown as FnCrudOptions;

  const buttons = (useActionbarProps(props, vi.fn(), ref([]), vi.fn()) as any).value.buttons;

  expect(Object.keys(buttons)).toEqual(["earlier", "later", "defaultOrder", "add"]);
});

it("行选择列默认不固定，可按 rowSelect.fixed 配置固定", () => {
  const createColumn = (fixed?: "left" | "right" | null) =>
    createRowSelectionColumn({
      rowSelect: { fixed },
      selectedRowKeys: [],
      pageKeys: [],
      radioName: "selection",
      getRecordId: () => "1",
      changeSelection: vi.fn(),
      togglePageSelection: vi.fn(),
    });

  const getFixed = (column: ReturnType<typeof createColumn>) => (column.cell && !isFnComputeValue(column.cell) ? column.cell.fixed : undefined);

  expect(getFixed(createColumn())).toBeUndefined();
  expect(getFixed(createColumn("left"))).toBe("left");
});

it("当前 pageSize 不在选项中时追加到末尾", () => {
  const pagination = usePaginationProps({ columns: {}, request: { pageRequest: vi.fn() } }, { current: 1, pageSize: 5, total: 3 }, vi.fn()).value;

  expect(pagination.pageSizeOptions).toEqual(["10", "20", "50", "100", "5"]);
});

it("默认显示跳页输入并允许分页配置关闭", () => {
  const page = { current: 1, pageSize: 10, total: 20 };
  const onChange = vi.fn();
  const defaultPagination = usePaginationProps({ columns: {}, request: { pageRequest: vi.fn() }, pagination: {} }, page, onChange).value;
  const hiddenJumper = usePaginationProps({ columns: {}, request: { pageRequest: vi.fn() }, pagination: { showQuickJumper: false } }, page, onChange).value;

  expect(defaultPagination.showQuickJumper).toBe(true);
  expect(hiddenJumper.showQuickJumper).toBe(false);
});

it("切换每页条数后保留配置的选项顺序", () => {
  const props: FnCrudOptions = { columns: {}, request: { pageRequest: vi.fn() }, pagination: { pageSizeOptions: ["50", "10", "20"] } };
  const page = reactive({ current: 1, pageSize: 10, total: 100 });
  const pagination = usePaginationProps(props, page, vi.fn());

  expect(pagination.value.pageSizeOptions).toEqual(["50", "10", "20"]);
  page.pageSize = 20;
  expect(pagination.value.pageSizeOptions).toEqual(["50", "10", "20"]);
});

it("pagination props 将页码变化交给传入的分页行为", () => {
  const onChange = vi.fn();
  const props = { columns: {}, request: { pageRequest: vi.fn() }, pagination: {} } as unknown as FnCrudOptions;
  const pagination = usePaginationProps(props, { current: 1, pageSize: 10, total: 20 }, onChange).value;

  pagination.onChange(2, 10);

  expect(pagination.show).toBe(true);
  expect(onChange).toHaveBeenCalledWith(2, 10);
});
