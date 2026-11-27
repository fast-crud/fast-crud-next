<template>
  <div class="fn-input-wrapper" :class="{ 'fn-input-wrapper--multiline': multiline }" :style="wrapperStyle">
    <textarea v-if="multiline" ref="inputElement" v-bind="$attrs" class="fn-input" :class="{ 'fn-input--has-clear': canClear && !$attrs.readonly }" :value="modelValue" :disabled="disabled" :placeholder="placeholder" :aria-label="ariaLabel" @input="handleInput" @blur="$emit('blur', $event)" />
    <input v-else ref="inputElement" v-bind="$attrs" class="fn-input" :class="{ 'fn-input--has-clear': canClear && !$attrs.readonly }" :value="modelValue" :disabled="disabled" :placeholder="placeholder" :aria-label="ariaLabel" :type="type" @input="handleInput" @blur="$emit('blur', $event)" />
    <button v-if="canClear && !$attrs.readonly" type="button" class="fn-input-clear" aria-label="清除文本" title="清除文本" @mousedown.prevent @click.stop="clearValue">
      <X width="1em" height="1em" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, ref, unref, useAttrs, type CSSProperties } from "vue";
import { X } from "@lucide/vue";
import { fnFieldLabelKey } from "../render/context.ts";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{ modelValue?: string | number; disabled?: boolean; clear?: boolean; label?: string; placeholder?: string; type?: string; multiline?: boolean }>(), { type: "text", clear: false });
const fieldLabel = inject(fnFieldLabelKey, undefined);
const emit = defineEmits<{ "update:modelValue": [value: string | number | undefined]; blur: [event: FocusEvent] }>();
const attrs = useAttrs();
const inputElement = ref<HTMLInputElement | HTMLTextAreaElement>();
const canClear = computed(() => props.clear && !props.disabled && props.modelValue !== undefined && props.modelValue !== "");
const wrapperStyle = computed(() => {
  const style = attrs.style as CSSProperties | string | undefined;
  if (typeof style === "string") return style;
  return style && typeof style === "object" ? { width: style.width, minWidth: style.minWidth, maxWidth: style.maxWidth, flex: style.flex } : undefined;
});
const ariaLabel = computed(() => {
  const externalLabel = attrs["aria-label"];
  return typeof externalLabel === "string" ? externalLabel : props.label || unref(fieldLabel) || props.placeholder;
});

function clearValue(): void {
  if (!canClear.value || attrs.readonly) return;
  inputElement.value?.focus();
  emit("update:modelValue", !props.multiline && props.type === "number" ? undefined : "");
}

function handleInput(event: Event): void {
  const input = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (!props.multiline && props.type === "number") {
    const number = (input as HTMLInputElement).valueAsNumber;
    emit("update:modelValue", Number.isNaN(number) ? undefined : number);
    return;
  }
  emit("update:modelValue", input.value);
}
</script>

<style lang="less">
.fn-input-wrapper {
  position: relative;
  width: 100%;
  min-width: 0;

  .fn-input-clear {
    position: absolute;
    top: 50%;
    right: 6px;
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    transform: translateY(-50%);
    border: 0;
    border-radius: var(--fn-border-radius, 5px);
    color: var(--fn-color-text-secondary, #536176);
    background: transparent;
    cursor: pointer;

    &:hover { color: var(--fn-color-text, #172033); background: var(--fn-color-fill-secondary, #edf0f4); }
    &:focus-visible { outline: 2px solid var(--fn-color-primary, #1677ff); outline-offset: 1px; }
  }

  &--multiline .fn-input-clear {
    top: 6px;
    transform: none;
  }
}

.fn-input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: var(--fn-control-height, 32px);
  padding: 4px 10px;
  border: 1px solid var(--fn-color-border, #d0d5dd);
  border-radius: var(--fn-border-radius, 5px);
  outline: none;
  color: var(--fn-color-text, #344054);
  background: var(--fn-color-bg-container, #fff);
  font: inherit;

  &--has-clear { padding-right: 36px; }

  &:focus {
    border-color: var(--fn-color-primary, #1677ff);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--fn-color-primary, #1677ff) 18%, transparent);
  }

  &:disabled {
    color: var(--fn-color-text-tertiary, #98a2b1);
    background: var(--fn-color-fill-secondary, #f2f4f7);
    cursor: not-allowed;
  }

}
</style>
