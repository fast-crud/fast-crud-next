import { beforeEach, expect, it, vi } from "vitest";
import { computed, createSSRApp, nextTick, reactive, type VNode } from "vue";
import { renderToString } from "vue/server-renderer";
import { FnInputNumber, FnPopover, FnSelect, resolveComputedValue, type FnCrudOptions, type FnTableColumn } from "@fast-crud/fast-crud-next";
import ComputeView from "./index.vue";

let options: Pick<FnCrudOptions, "columns" | "actionbar" | "size" | "onUpdate:size">;
let actionRightSlot: (() => VNode[]) | undefined;
vi.mock("@fast-crud/fast-crud-next", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@fast-crud/fast-crud-next")>();
  return {
    ...actual,
    FnCrud: {
      props: ["columns", "actionbar", "size", "onUpdate:size"],
      setup(props: typeof options, { slots }: { slots: Record<string, (() => VNode[]) | undefined> }) {
        options = props;
        actionRightSlot = slots.actionRight;
        return () => null;
      },
    },
  };
});

beforeEach(async () => {
  await renderToString(createSSRApp(ComputeView));
});

it("表格开关使用 vModel 配置，单价输入按本行状态禁用", () => {
  const first = reactive({ customPrice: false, unitPrice: 680 });
  const second = reactive({ customPrice: true, unitPrice: 120 });
  const cell = (field: string, row: typeof first) => resolveComputedValue(options.columns[field].cell, { type: "row", row }) as FnTableColumn;
  const firstPrice = computed(() => cell("unitPrice", first));
  const secondPrice = computed(() => cell("unitPrice", second));

  expect(options.columns.customPrice.cell).toMatchObject({ component: { name: expect.anything() } });
  expect(options.columns.customPrice.cell.component).not.toHaveProperty("computeFn");
  expect(firstPrice.value).toMatchObject({ component: { disabled: true } });
  first.customPrice = true;
  expect(firstPrice.value).toMatchObject({ component: { disabled: false } });
  first.customPrice = false;
  expect(firstPrice.value).toMatchObject({ component: { disabled: true } });
  expect(secondPrice.value).toMatchObject({ component: { disabled: false } });
});

it("操作栏按钮通过外部状态禁用并重新启用数量输入", () => {
  const quantity = options.columns.quantity.cell as FnTableColumn;
  const toggle = options.actionbar?.buttons.toggleQuantity?.click;

  expect(quantity).toMatchObject({ component: { disabled: false } });
  toggle?.({ type: "row" });
  expect(quantity).toMatchObject({ component: { disabled: true } });
  toggle?.({ type: "row" });
  expect(quantity).toMatchObject({ component: { disabled: false } });
});

it("操作栏数字输入动态更新 CRUD 字号", async () => {
  const getSizeInput = () => {
    const sizeLabel = actionRightSlot?.().find((node) => node.type === "label");
    return (sizeLabel?.children as VNode[] | undefined)?.find((node) => node.props?.["aria-label"] === "CRUD 区域字号");
  };
  const sizeInput = getSizeInput();
  const updateSize = sizeInput?.props?.["onUpdate:modelValue"];

  expect(sizeInput?.type).toBe(FnInputNumber);
  expect(sizeInput?.props).toMatchObject({ "model-value": 14, min: "10", max: "24", step: "1" });
  expect(options.size).toBe(14);
  expect(updateSize).toEqual(expect.any(Function));

  (updateSize as (size: number) => void)(18);
  await nextTick();

  expect(getSizeInput()?.props?.["model-value"]).toBe(18);
});

it("表单开关实时控制单价字段显隐并保留原值", () => {
  const form = reactive({ customPrice: false, unitPrice: 680 });
  const unitPrice = computed(() => resolveComputedValue(options.columns.unitPrice.form, { type: "form", form }));

  expect(unitPrice.value).toMatchObject({ show: false });
  form.customPrice = true;
  expect(unitPrice.value).toMatchObject({ show: true });
  form.customPrice = false;
  expect(unitPrice.value).toMatchObject({ show: false });
  expect(form.unitPrice).toBe(680);
});

it("计价设置通过 FnSelect 更新新增表单的默认层级", () => {
  const popover = actionRightSlot?.().find((node) => node.type === FnPopover);
  const [settings] = (popover?.children as { content: (context: { close: () => void }) => VNode[] }).content({ close: vi.fn() });
  const [label] = settings.children as VNode[];
  const select = (label.children as VNode[]).find((node) => node.type === FnSelect);

  expect(select?.props?.options).toEqual([
    { label: "标准", value: "标准" },
    { label: "高级", value: "高级" },
  ]);
  select?.props?.["onUpdate:modelValue"]("高级");
  expect(options.columns.tier.form).toMatchObject({ value: "高级" });
});
