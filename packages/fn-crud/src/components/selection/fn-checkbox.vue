<template>
  <component :is="label ? 'label' : 'span'" class="fn-checkbox-control" :class="{ 'is-disabled': disabled, 'has-label': label }">
    <span class="fn-checkbox-box">
      <input ref="input" class="fn-checkbox" type="checkbox" :checked="modelValue" :disabled="disabled" :aria-label="label || text" v-bind="attrs" @change="change" />
      <Minus v-if="indeterminate" class="fn-checkbox-icon" :stroke-width="3" aria-hidden="true" />
      <Check v-else class="fn-checkbox-icon fn-checkbox-icon--check" :stroke-width="3" aria-hidden="true" />
    </span>
    <span v-if="label" class="fn-checkbox-label">{{ label }}</span>
  </component>
</template>

<script setup lang="tsx">
import { Check, Minus } from "@lucide/vue";
import { useAttrs, useTemplateRef, watchPostEffect } from "vue";

defineOptions({ name: "FnCheckbox", inheritAttrs: false });

const attrs = useAttrs();
const props = withDefaults(defineProps<{ modelValue?: boolean; disabled?: boolean; indeterminate?: boolean; label?: string; text?: string }>(), {
  modelValue: false,
  disabled: false,
  indeterminate: false,
});
const emit = defineEmits<{ "update:modelValue": [value: boolean]; change: [value: boolean, event: Event] }>();
const input = useTemplateRef<HTMLInputElement>("input");

watchPostEffect(() => {
  if (input.value) input.value.indeterminate = props.indeterminate;
});

function change(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  emit("update:modelValue", checked);
  emit("change", checked, event);
}
</script>

<style lang="less">
.fn-checkbox {
  box-sizing: border-box;
  width: var(--fn-checkbox-size, 16px);
  height: var(--fn-checkbox-size, 16px);
  flex: none;
  margin: 0;
  appearance: none;
  border: 1px solid var(--fn-color-border, #c5ceda);
  border-radius: var(--fn-checkbox-border-radius, var(--fn-border-radius));
  background: var(--fn-color-bg-container, #fff);
  cursor: pointer;
  vertical-align: middle;
  &:checked,
  &:indeterminate {
    border-color: var(--fn-color-primary, #1677ff);
    background: var(--fn-color-primary, #1677ff);
  }
  outline: 2px solid transparent;
  outline-offset: 2px;
  transition: outline-color var(--fn-focus-duration, 120ms) ease-out;

  @media (forced-colors: active) {
    &:not(:focus-visible) {
      outline: none;
    }
  }

  &:focus-visible {
    outline-color: color-mix(in srgb, var(--fn-color-primary, #1677ff) 50%, transparent);
  }
  &:disabled {
    border-color: var(--fn-color-border-secondary, #e4e8ee);
    background: var(--fn-color-fill-secondary, #f2f4f7);
    cursor: not-allowed;
  }
}

.fn-checkbox-control {
  display: inline-flex;
  flex: none;
  align-items: center;
  vertical-align: middle;

  &.has-label {
    gap: 6px;
    cursor: pointer;

    &.is-disabled {
      color: var(--fn-color-text-tertiary, #98a2b1);
      cursor: not-allowed;
    }
  }

  .fn-checkbox-box {
    position: relative;
    display: flex;
    flex: none;
  }

  .fn-checkbox-icon {
    position: absolute;
    inset: 0;
    margin: auto;
    width: 68.75%;
    height: 68.75%;
    color: var(--fn-color-white, #fff);
    pointer-events: none;

    &--check {
      opacity: 0;
      scale: 0;
      transition:
        scale 100ms cubic-bezier(0.71, -0.46, 0.88, 0.6),
        opacity 100ms;
    }
  }

  .fn-checkbox:checked + .fn-checkbox-icon--check {
    opacity: 1;
    scale: 1;
    transition:
      scale 200ms cubic-bezier(0.12, 0.4, 0.29, 1.46) 100ms,
      opacity 200ms 100ms;
  }

  @media (prefers-reduced-motion: reduce) {
    .fn-checkbox-icon--check,
    .fn-checkbox:checked + .fn-checkbox-icon--check {
      transition: none;
    }
  }

  &.is-disabled .fn-checkbox-icon {
    color: var(--fn-color-text-tertiary, #98a2b1);
  }
}
</style>
