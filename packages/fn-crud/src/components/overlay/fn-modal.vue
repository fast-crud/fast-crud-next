<template>
  <Teleport :to="overlayTarget" defer>
    <Transition name="fn-modal" appear @after-leave="emit('closed')">
      <div v-if="props.open" class="fn-modal-mask" :class="{ 'fn-modal-mask-maximized': fullscreenState }" @mousedown.self="close">
        <div
          ref="modalElementRef"
          :class="['fn-modal', { 'fn-modal-maximized': fullscreenState }]"
          :style="modalStyle"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="title || slots?.title ? titleId : undefined"
          v-bind="attrs"
        >
          <div ref="headerRef" class="fn-modal-titlebar">
            <div class="fn-modal-title-group">
              <FnRender v-if="slots?.headerLeft" :render="slots.headerLeft" :get-context="getSlotContext" />
              <div :id="titleId" class="fn-modal-title">
                <FnRender v-if="slots?.title" :render="slots.title" :get-context="getSlotContext" />
                <template v-else>{{ title }}</template>
              </div>
              <FnRender v-if="slots?.headerRight" :render="slots.headerRight" :get-context="getSlotContext" />
            </div>

            <div class="fn-modal-titlebar-actions">
              <FnRender v-if="slots?.headerActionLeft" :render="slots.headerActionLeft" :get-context="getSlotContext" />
              <button class="fn-modal-titlebar-button" type="button" :title="maximizeText" :aria-label="maximizeText" @click.stop="toggleMaximized">
                <Minimize2 v-if="fullscreenState" width="1em" height="1em" />
                <Maximize2 v-else width="1em" height="1em" />
              </button>
              <button class="fn-modal-titlebar-button" type="button" :title="closeText" :aria-label="closeText" @click.stop="close">
                <X width="1em" height="1em" />
              </button>
              <FnRender v-if="slots?.headerActionRight" :render="slots.headerActionRight" :get-context="getSlotContext" />
            </div>
          </div>
          <div class="fn-modal-body">
            <FnRender v-if="slots?.bodyTop" :render="slots.bodyTop" :get-context="getSlotContext" />
            <div class="fn-modal-body-content">
              <FnRender v-if="slots?.bodyLeft" :render="slots.bodyLeft" :get-context="getSlotContext" />
              <div class="fn-modal-body-main">
                <FnRender v-if="props.open && slots?.default" :render="slots.default" :get-context="getSlotContext" />
              </div>
              <FnRender v-if="slots?.bodyRight" :render="slots.bodyRight" :get-context="getSlotContext" />
            </div>
            <FnRender v-if="slots?.bodyBottom" :render="slots.bodyBottom" :get-context="getSlotContext" />
          </div>
          <div v-if="footer !== null && footer !== false" class="fn-modal-footer">
            <FnRender v-if="slots?.footerLeft" :render="slots.footerLeft" :get-context="getSlotContext" />
            <FnRender v-if="slots?.footer" :render="slots.footer" :get-context="getSlotContext" />
            <template v-else>
              <template v-for="(button, key) in buttonProps" :key="key"><FnButton v-if="button.show !== false" v-bind="button" /></template>
            </template>
            <FnRender v-if="slots?.footerRight" :render="slots.footerRight" :get-context="getSlotContext" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { Maximize2, Minimize2, X } from "@lucide/vue";
import { useAttrs, computed, getCurrentInstance, inject, nextTick, onBeforeUnmount, onMounted, ref, useId, useSlots, watch, type CSSProperties } from "vue";
import FnButton from "../button/fn-button.vue";
import FnRender from "../render/fn-render.ts";
import type { FnModalProps } from "./types";
import type { FnSlots } from "../render/types";
import { useMerge } from "../use/use-merge";
import { fnCrudFontSizeKey, fnOverlayTargetKey } from "../provider/context";

defineOptions({ name: "FnModal", inheritAttrs: false });

const attrs = useAttrs();

const props = withDefaults(defineProps<FnModalProps>(), {
  open: false,
  title: "",
  width: 920,
  draggable: true,
  confirmLoading: false,
  // footer 类型含 Boolean，必须显式保留 undefined，避免未配置时被转为 false。
  footer: undefined,
});
const vueSlots = getCurrentInstance() ? useSlots() : {};
const slots = computed<FnSlots>(() => ({
  ...(props.slots ?? {}),
  ...(vueSlots as FnSlots),
}));
const emit = defineEmits<{
  "update:open": [value: boolean];
  confirm: [];
  reset: [];
  closed: [];
}>();
const fullscreenState = ref(false);
const titleId = useId();
const overlayTarget = inject(fnOverlayTargetKey, "body");
const closeText = "关闭";
const maximizeText = computed(() => (fullscreenState.value ? "还原窗口" : "最大化"));
const crudFontSize = inject(fnCrudFontSizeKey, undefined);
const modalStyle = computed<CSSProperties>(
  () =>
    ({
      width: fullscreenState.value ? "100%" : typeof props.width === "number" ? `${props.width}px` : props.width,
      ...(crudFontSize
        ? {
            "--fn-crud-font-size": `${crudFontSize.value}px`,
            "--fn-tag-font-size": `${crudFontSize.value - 1}px`,
          }
        : {}),
    }) as CSSProperties,
);
function getSlotContext() {
  return { close, confirm: () => emit("confirm"), loading: props.confirmLoading };
}

const defaultButtons = computed(() => ({
  reset: {
    show: true,
    text: "重置",
    type: "default",
    click: () => emit("reset"),
  },
  cancel: {
    show: true,
    text: "取消",
    type: "default",
    click: close,
  },
  confirm: { show: true, text: "确定", type: "primary", loading: props.confirmLoading, click: () => emit("confirm") },
}));

const { merge } = useMerge();
const buttonProps = computed(() => {
  return merge({}, defaultButtons.value, props.buttons ?? {});
});
const headerRef = ref<HTMLElement>();
const modalElementRef = ref<HTMLElement>();
let modalElement: HTMLElement | undefined;
let offsetX = 0;
let offsetY = 0;

watch(
  () => props.open,
  (value) => {
    if (value) {
      void nextTick(bindDrag);
    }
  },
);
onMounted(() => {
  if (props.open) {
    void nextTick(bindDrag);
  }
});

function close() {
  emit("update:open", false);
}

function openModal() {
  emit("update:open", true);
}

function setFullscreen(value: boolean) {
  if (fullscreenState.value === value) {
    return;
  }
  fullscreenState.value = value;
  if (value) {
    resetPosition();
  }
}

function toggleMaximized() {
  setFullscreen(!fullscreenState.value);
}

function bindDrag() {
  if (!props.draggable || !headerRef.value) {
    return;
  }
  modalElement = modalElementRef.value;
  headerRef.value.addEventListener("mousedown", onMouseDown);
}

function onMouseDown(event: MouseEvent) {
  if (fullscreenState.value || (event.target as HTMLElement).closest("button")) {
    return;
  }
  let lastX = event.clientX;
  let lastY = event.clientY;
  const onMouseMove = (moveEvent: MouseEvent) => {
    const header = headerRef.value;
    if (!header) {
      return;
    }
    const bounds = header.getBoundingClientRect();
    const viewport = document.documentElement;
    const deltaX = moveEvent.clientX - lastX;
    const deltaY = moveEvent.clientY - lastY;
    // 左右允许标题栏移出 70%，上下保持标题栏完整可见。
    const horizontalOverflow = bounds.width * 0.7;
    const minDeltaX = -bounds.left - horizontalOverflow;
    const maxDeltaX = Math.max(minDeltaX, viewport.clientWidth - bounds.right + horizontalOverflow);
    const maxDeltaY = Math.max(-bounds.top, viewport.clientHeight - bounds.bottom);
    offsetX += Math.min(Math.max(deltaX, minDeltaX), maxDeltaX);
    offsetY += Math.min(Math.max(deltaY, -bounds.top), maxDeltaY);
    lastX = moveEvent.clientX;
    lastY = moveEvent.clientY;
    applyPosition();
  };
  const onMouseUp = () => {
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup", onMouseUp);
  };
  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup", onMouseUp);
}

function applyPosition() {
  if (modalElement) {
    modalElement.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  }
}

function resetPosition() {
  offsetX = 0;
  offsetY = 0;
  if (modalElement) {
    modalElement.style.transform = "";
  }
}

onBeforeUnmount(() => {
  headerRef.value?.removeEventListener("mousedown", onMouseDown);
});

defineExpose({ fullscreen: fullscreenState, open: openModal, close, setFullscreen, toggleFullscreen: toggleMaximized });
</script>

<style lang="less">
.fn-modal-mask {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.45);

  // 空间不足时上下留白等量收缩，多余空间留在弹窗下方。
  &:not(.fn-modal-mask-maximized) {
    &::before,
    &::after {
      content: "";
      flex: 0 1 calc(120px - 24px);
    }

    &::after {
      flex-grow: 1;
    }
  }
}

.fn-modal-enter-active,
.fn-modal-leave-active {
  transition: background-color 180ms ease;
}

.fn-modal-enter-active .fn-modal,
.fn-modal-leave-active .fn-modal {
  transition:
    opacity 180ms ease,
    scale 180ms ease;
}

.fn-modal-enter-from,
.fn-modal-leave-to {
  background-color: transparent;

  .fn-modal {
    opacity: 0;
    scale: 0.96;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fn-modal-enter-active,
  .fn-modal-leave-active,
  .fn-modal-enter-active .fn-modal,
  .fn-modal-leave-active .fn-modal {
    transition-duration: 0.01ms;
  }
}

.fn-modal {
  box-sizing: border-box;
  font-size: var(--fn-crud-font-size, 14px);
  flex: none;
  max-width: 100%;
  max-height: 100%;
  overflow: hidden;
  border-radius: var(--fn-border-radius);
  color: var(--fn-color-text);
  background: var(--fn-color-bg-elevated);
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  box-shadow:
    0 6px 16px rgba(0, 0, 0, 0.08),
    0 3px 6px -4px rgba(0, 0, 0, 0.12);

  .fn-modal-body {
    min-height: 0;
    overflow: auto;
    padding: 24px;
    flex: auto;
    display: flex;
    flex-direction: column;

    > * {
      flex-shrink: 0;
    }
  }
  .fn-modal-body-content {
    display: flex;
    align-items: stretch;
    flex-grow: 1;
  }
  .fn-modal-body-main {
    flex: 1;
    min-width: 0;
  }
  .fn-modal-titlebar {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    cursor: move;
    user-select: none;
    line-height: 30px;
    .fn-modal-title {
      font-weight: 600;
    }
  }
  .fn-modal-title-group {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 12px;
    margin-right: auto;
  }
  .fn-modal-title {
    font-size: 1.1429em;
  }

  .fn-modal-titlebar-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    // margin-right: 24px;

    .fn-modal-titlebar-button {
      display: inline-flex;
      width: 28px;
      height: 28px;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: 0;
      border-radius: var(--fn-border-radius);
      color: var(--fn-color-text-tertiary);
      background: transparent;
      cursor: pointer;
      &:hover {
        color: var(--fn-color-text);
        background: var(--fn-color-fill-secondary);
      }
    }
  }

  .fn-modal-footer {
    display: flex;
    flex-shrink: 0;
    justify-content: flex-end;
    gap: 8px;
    line-height: 30px;
  }
}

.fn-modal-maximized {
  width: 100% !important;
  height: 100%;
  border-radius: 0;
}
</style>
