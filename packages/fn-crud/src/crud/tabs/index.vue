<template>
  <div v-if="show !== false" ref="tabListRef" class="fn-tabs" role="tablist">
    <FnRender v-if="slots?.before" :render="slots.before" :ctx="{ tabs, modelValue }" />
    <button
      v-for="item in tabs"
      :key="typeof item.value + ':' + item.value"
      type="button"
      class="fn-tabs-item"
      :class="{ active: modelValue === item.value }"
      role="tab"
      :aria-selected="modelValue === item.value"
      @click="selectTab(item.value)"
    >
      <FnRender v-if="slots?.item" :render="slots.item" :ctx="{ item, active: modelValue === item.value }" />
      <template v-else>
        {{ item.label }}
        <span v-if="showCount" class="fn-tabs-count">{{ item.count || 0 }}</span>
      </template>
    </button>
    <FnRender v-if="slots?.after" :render="slots.after" :ctx="{ tabs, modelValue }" />
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, toRefs, watch } from "vue";
import FnRender from "../../components/render/fn-render.ts";
import type { DictOption, DictValue, FnSlots } from "../../types/index.ts";
defineOptions({ name: "FnTabs" });
const props = withDefaults(defineProps<{ show?: boolean; tabs: DictOption[]; modelValue?: DictValue; showCount?: boolean; slots?: FnSlots }>(), {
  show: true,
  modelValue: "",
  showCount: true,
  slots: () => ({}),
});
const { show, tabs, modelValue, showCount, slots } = toRefs(props);
const emit = defineEmits<{ "update:modelValue": [value: DictValue] }>();
const tabListRef = ref<HTMLElement>();

function selectTab(value: DictValue): void {
  emit("update:modelValue", value);
}

function scrollActiveTabIntoView(): void {
  const tabList = tabListRef.value;
  if (!tabList) {
    return;
  }
  const activeTab = tabList.querySelector<HTMLElement>(".fn-tabs-item.active");
  activeTab?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

onMounted(() => {
  scrollActiveTabIntoView();
});
watch(
  () => props.modelValue,
  async () => {
    await nextTick();
    scrollActiveTabIntoView();
  },
);
</script>

<style lang="less">
.fn-tabs {
  display: flex;
  min-width: 0;
  flex: 1;
  gap: 24px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  .fn-tabs-item {
    position: relative;
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-height: 35px;
    padding: 0 1px;
    border: 0;
    color: var(--fn-color-text-tertiary);
    background: transparent;
    font-size: inherit;
    white-space: nowrap;
    cursor: pointer;
    transition: color 140ms ease;

    &::after {
      position: absolute;
      right: 0;
      bottom: -1px;
      left: 0;
      height: 2px;
      background: var(--fn-color-primary);
      content: "";
      opacity: 0;
      transform: scaleX(0);
      transform-origin: center;
      transition:
        opacity 140ms ease,
        transform 180ms ease-out;
    }

    &.active {
      color: var(--fn-color-text);
      font-weight: 600;

      &::after {
        opacity: 1;
        transform: scaleX(1);
      }
    }
  }

  .fn-tabs-count {
    margin-left: 5px;
    color: var(--fn-color-text-quaternary);
    font-size: 0.8462em;
  }

  .dark & {
    .fn-tabs-item.active {
      color: var(--fn-color-text);
    }

    .fn-tabs-item.active .fn-tabs-count {
      color: var(--fn-color-text-secondary);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fn-tabs-item,
    .fn-tabs-item::after {
      transition: none;
    }
  }
}
</style>
