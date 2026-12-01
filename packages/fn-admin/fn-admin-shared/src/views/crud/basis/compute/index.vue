<script setup lang="tsx">
import { computed, markRaw, reactive, ref } from "vue";
import { FnButtonBase, FnCrud, FnInput, FnInputNumber, FnPopover, FnSelect, FnSwitch, FnTooltip, compute, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";
import { createCrudApi } from "@fast-crud/fn-admin-shared/service/crud-api";

defineOptions({ name: "CrudBasisComputeDemo" });

interface RowType {
  id: number;
  product: string;
  quantity: number;
  customPrice: boolean;
  unitPrice: number;
  tier: string;
  total: number;
}
const api = createCrudApi<RowType>("FnAdminCompute");

const tier = ref("标准");
const disabledRef = ref(false);
const inputComponent = markRaw(FnInput);
const priceSwitch = markRaw(FnSwitch);
const numberInput = { name: markRaw(FnInputNumber), vModel: "modelValue" };
const tierOptions = [
  { label: "标准", value: "标准" },
  { label: "高级", value: "高级" },
];

const crudState = reactive<FnCrudState<RowType>>({
  id: "shared-compute-orders",
  heading: { title: "动态计算示例", description: "调整操作栏中的字号，或打开某行的「自定义单价」，观察列表组件和总价的动态变化。" },
  size: 14,
  table: { rowKey: "id", minWidth: 920 },
  rowHandle: { width: 140 },
  columns: {
    id: { key: "id", title: "ID", form: { show: false }, cell: { order: 0, width: 85 } },
    product: {
      key: "product",
      title: "套餐",
      form: { rules: [{ required: true, message: "请输入套餐名称" }] },
      cell: { order: 1 },
      search: { component: { name: inputComponent, vModel: "modelValue", placeholder: "搜索套餐" } },
    },
    quantity: {
      key: "quantity",
      title: "数量",
      form: { value: 1, component: numberInput },
      cell: {
        order: 2,
        width: 90,
        component: {
          ...numberInput,
          disabled: disabledRef,
        },
      },
    },
    customPrice: {
      key: "customPrice",
      title: "自定义单价",
      form: { value: false, component: { name: priceSwitch } },
      cell: {
        order: 3,
        width: 110,
        component: { name: priceSwitch },
      },
    },
    unitPrice: {
      key: "unitPrice",
      title: "单价",
      form: {
        show: compute(({ form }) => Boolean(form?.customPrice)),
        value: 100,
        component: numberInput,
      },
      cell: {
        order: 4,
        width: 100,
        component: {
          ...numberInput,
          disabled: compute(({ row }: { row?: RowType }) => !row?.customPrice),
        },
      },
    },
    tier: { key: "tier", title: "计价层级", form: { value: computed(() => tier.value) }, cell: { order: 5, width: 110 } },
    total: {
      key: "total",
      title: "动态总价",
      form: { show: false },
      cell: {
        order: 6,
        width: 120,
        render: ({ row }) => `¥${(Number(row.quantity || 0) * Number(row.unitPrice || 0)).toLocaleString()}`,
      },
    },
  },
  actionbar: {
    buttons: {
      toggleQuantity: {
        text: computed(() => {
          return disabledRef.value ? "启用数量输入" : "禁用数量输入";
        }),
        type: "default",
        order: 10,
        click: () => {
          disabledRef.value = !disabledRef.value;
        },
      },
    },
  },
  request: api,
});
useFnCrud({ state: crudState });

function updateCrudSize(size: string | number | undefined): void {
  if (typeof size === "number" && Number.isFinite(size)) {
    crudState.size = size;
  }
}
</script>

<template>
  <div class="crud-page compute-page">
    <FnCrud v-bind="crudState">
      <template #actionRight>
        <FnTooltip placement="bottom">
          <template #default="{ attrs }">
            <FnButtonBase v-bind="attrs" text="计价公式" />
          </template>
          <template #content>动态总价 = 数量 × 单价</template>
        </FnTooltip>
        <FnPopover label="计价设置">
          <template #default="{ attrs }">
            <FnButtonBase v-bind="attrs" text="计价设置" />
          </template>
          <template #content="{ close }">
            <div class="compute-page-price-settings">
              <label class="compute-page-price-setting">
                计价层级
                <FnSelect v-model="tier" :options="tierOptions" aria-label="计价层级" />
              </label>
              <FnButtonBase text="完成" @click="close" />
            </div>
          </template>
        </FnPopover>
        <label class="compute-page-size-setting">
          CRUD 字号
          <FnInputNumber :model-value="crudState.size" min="10" max="24" step="1" aria-label="CRUD 区域字号" @update:model-value="updateCrudSize" />
        </label>
      </template>
    </FnCrud>
  </div>
</template>

<style lang="less">
.compute-page {
  .compute-page-size-setting {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--fn-color-text, inherit);

    .fn-input-wrapper {
      box-sizing: border-box;
      width: 5em;
      flex: none;
    }
  }
}

.compute-page-price-settings {
  display: flex;
  align-items: center;
  gap: 12px;
}

.compute-page-price-setting {
  display: inline-flex;
  align-items: center;
  gap: 8px;

  .fn-select {
    width: 8em;
    flex: none;
  }
}

.fn-select-panel:has(> [aria-label="计价层级"]) {
  z-index: 2300;
}
</style>
