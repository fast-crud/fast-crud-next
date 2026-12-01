<template>
  <button
    class="fn-switch"
    :class="{ 'fn-switch--with-label': checkedLabel || uncheckedLabel }"
    type="button"
    role="switch"
    :aria-label="label"
    :aria-checked="modelValue"
    :disabled="disabled"
    @click="toggle"
  >
    <span v-if="checkedLabel || uncheckedLabel" class="fn-switch-label" aria-hidden="true">
      <span class="fn-switch-label-measure">{{ checkedLabel }}</span>
      <span class="fn-switch-label-measure">{{ uncheckedLabel }}</span>
      <span class="fn-switch-label-current">{{ modelValue ? checkedLabel : uncheckedLabel }}</span>
    </span>
  </button>
</template>

<script setup lang="tsx">
defineOptions({ name: "FnSwitch" });

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    disabled?: boolean;
    label?: string;
    checkedLabel?: string;
    uncheckedLabel?: string;
  }>(),
  {
    modelValue: false,
    disabled: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  change: [value: boolean, event: MouseEvent];
}>();

function toggle(event: MouseEvent): void {
  if (props.disabled) return;

  const checked = !props.modelValue;
  emit("update:modelValue", checked);
  emit("change", checked, event);
}
</script>

<style lang="less">
.fn-switch {
  position: relative;
  display: inline-flex;
  box-sizing: border-box;
  inline-size: 36px;
  block-size: 22px;
  flex: none;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--fn-color-text-quaternary, #8b95a5);
  cursor: pointer;
  vertical-align: middle;

  &::before {
    position: absolute;
    inset-block-start: 3px;
    inset-inline-start: 3px;
    inline-size: 16px;
    block-size: 16px;
    border-radius: 50%;
    background: #fff;
    content: "";
    scale: 1;
  }

  &--with-label {
    inline-size: max-content;
    min-inline-size: 44px;
  }

  .fn-switch-label {
    display: grid;
    grid-template-columns: max-content;
    box-sizing: border-box;
    align-items: center;
    overflow: hidden;
    padding-inline: 24px 9px;
    color: var(--fn-color-white, #fff);
    font-size: calc(var(--fn-table-font-size, var(--fn-crud-font-size, 14px)) - 2px);
    line-height: 1;
    white-space: nowrap;
    pointer-events: none;

    > span {
      grid-area: 1 / 1;
    }
  }

  .fn-switch-label-measure {
    visibility: hidden;
  }

  &[aria-checked="true"] {
    background: var(--fn-color-primary, #1677ff);

    .fn-switch-label {
      padding-inline: 9px 24px;
    }

    &::before {
      inset-inline-start: calc(100% - 19px);
    }
  }

  outline: 2px solid transparent;
  outline-offset: 2px;

  @media (forced-colors: active) {
    &:not(:focus-visible) {
      outline: none;
    }
  }

  &:focus-visible {
    outline-color: var(--fn-color-primary, #1677ff);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition:
      background-color 180ms ease-out,
      outline-color var(--fn-focus-duration, 120ms) ease-out;

    &::before {
      transition:
        inset-inline-start 180ms cubic-bezier(0.2, 0.75, 0.25, 1),
        scale 120ms ease-out;
    }

    .fn-switch-label {
      transition: padding 200ms ease-in-out;
    }

    &:active:not(:disabled)::before {
      scale: 0.9;
    }
  }
}
</style>
