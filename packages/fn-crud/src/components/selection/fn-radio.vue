<template>
  <span class="fn-radio-control" :class="{ 'is-disabled': disabled, 'is-checked': Object.is(modelValue, value) }">
    <input class="fn-radio" type="radio" :value="value" :checked="Object.is(modelValue, value)" :disabled="disabled" :aria-label="label" v-bind="attrs" @change="change" />
    <span class="fn-radio-icon" aria-hidden="true"></span>
  </span>
</template>

<script setup lang="tsx">
import { useAttrs } from "vue";
import type { FnOptionValue } from "./types";

defineOptions({ name: "FnRadio", inheritAttrs: false });

const attrs = useAttrs();
const props = withDefaults(defineProps<{ modelValue?: FnOptionValue; value: FnOptionValue; label?: string; disabled?: boolean }>(), {
  modelValue: undefined,
  disabled: false,
});
const emit = defineEmits<{ "update:modelValue": [value: FnOptionValue]; change: [value: FnOptionValue, event: Event] }>();

function change(event: Event): void {
  if ((event.target as HTMLInputElement).checked) {
    emit("update:modelValue", props.value);
    emit("change", props.value, event);
  }
}
</script>

<style lang="less">
.fn-radio {
  box-sizing: border-box;
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  flex: none;
  margin: 0;
  appearance: none;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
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
    cursor: not-allowed;
  }
}

.fn-radio-control {
  position: relative;
  display: inline-block;
  width: 16px;
  height: 16px;
  flex: none;
  vertical-align: middle;

  .fn-radio-icon {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    border: 1px solid var(--fn-color-border, #c5ceda);
    border-radius: 50%;
    background: var(--fn-color-bg-container, #fff);
    pointer-events: none;
    transition:
      border-color 150ms ease,
      background-color 150ms ease;

    &::after {
      position: absolute;
      inset: 4px;
      border-radius: 50%;
      background: var(--fn-color-primary, #1677ff);
      content: "";
      opacity: 0;
      scale: 0;
      transition:
        opacity 120ms ease,
        scale 180ms cubic-bezier(0.12, 0.4, 0.29, 1.46);
    }
  }

  &.is-checked .fn-radio-icon {
    border-color: var(--fn-color-primary, #1677ff);
    &::after {
      opacity: 1;
      scale: 1;
    }
  }

  &.is-disabled .fn-radio-icon {
    background: var(--fn-color-fill-secondary, #f2f4f7);
    opacity: 0.7;
  }

  @media (prefers-reduced-motion: reduce) {
    .fn-radio-icon,
    .fn-radio-icon::after {
      transition: none;
    }
  }
}
</style>
