<template>
  <div class="fn-form-item" :class="{ 'fn-form-item-error': error }">
    <label v-if="label" class="fn-form-item-label" :for="htmlFor">{{ label }}</label>
    <div class="fn-form-item-control">
      <div class="fn-form-item-field">
        <slot />
      </div>
      <div
        class="fn-form-item-message"
        :class="{
          'fn-form-item-message--visible': error || help,
          'fn-form-item-error-message': error,
          'fn-form-item-help': !error && help,
        }"
        :role="error ? 'alert' : undefined"
      >
        {{ error || help }}
      </div>
    </div>
  </div>
</template>

<script setup lang="tsx">
import { provide } from "vue";
import { fnFormItemValidateKey } from "./context.ts";

defineOptions({ name: "FnFormItem" });

const props = defineProps<{ label?: string; error?: string; help?: string; htmlFor?: string; validate?: () => void | Promise<void> }>();
provide(fnFormItemValidateKey, () => props.validate?.());
</script>

<style lang="less">
.fn-form-item {
  display: flex;
  align-items: flex-start;
  min-width: 0;
  // margin-bottom: 16px;
  gap: 12px;

  .fn-form-item-label {
    flex: 0 0 var(--fn-form-label-width, 100px);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: var(--fn-control-height, 32px);
    padding-top: 0;
    color: #344054;
    text-align: right;
  }

  .fn-form-item-control {
    flex: 1;
    min-width: 0;
  }

  .fn-form-item-field {
    display: flex;
    align-items: center;
    min-height: var(--fn-control-height, 32px);
  }

  .fn-form-item-message {
    margin-top: 4px;
    min-height: 16px;
    font-size: var(--fn-crud-font-size, 12px);
    line-height: 16px;
    opacity: 0;
    translate: 0 -3px;
    transition:
      opacity 160ms ease,
      translate 160ms ease;

    &--visible {
      opacity: 1;
      translate: 0;
    }
  }

  .fn-form-item-help {
    color: #98a2b1;
  }

  .fn-form-item-error-message {
    color: #dc3545;
  }

  @media (prefers-reduced-motion: reduce) {
    .fn-form-item-message {
      transition: none;
    }
  }

  &.fn-form-item-error .fn-input {
    border-color: #dc3545;
    &:focus {
      box-shadow: 0 0 0 2px color-mix(in srgb, #dc3545 18%, transparent);
    }
  }

  .dark & {
    .fn-form-item-label {
      color: #d8dee8;
    }
    .fn-form-item-help {
      color: #98a2b1;
    }
  }
}
</style>
