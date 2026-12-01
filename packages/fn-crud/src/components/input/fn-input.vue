<template>
  <div
    class="fn-input-wrapper"
    :class="{ 'fn-input-wrapper--multiline': multiline, 'fn-input-wrapper--grouped': grouped, 'fn-input-wrapper--disabled': disabled }"
    :style="wrapperStyle"
  >
    <span v-if="prefix" class="fn-input-prefix">{{ prefix }}</span>
    <textarea
      v-if="multiline"
      ref="inputElement"
      v-bind="attrs"
      class="fn-input"
      :class="{ 'fn-input--has-clear': canClear && !attrs.readonly }"
      :value="modelValue"
      :disabled="disabled"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      @input="handleInput"
      @blur="$emit('blur', $event)"
    />
    <input
      v-else
      ref="inputElement"
      v-bind="attrs"
      class="fn-input"
      :class="{ 'fn-input--has-clear': canClear && !attrs.readonly }"
      :value="modelValue"
      :disabled="disabled"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      :type="type"
      @input="handleInput"
      @blur="$emit('blur', $event)"
    />
    <Transition name="fn-input-clear">
      <button v-if="canClear && !attrs.readonly" type="button" class="fn-input-clear" aria-label="清除文本" title="清除文本" @mousedown.prevent @click.stop="clearValue">
        <X width="1em" height="1em" aria-hidden="true" />
      </button>
    </Transition>
    <span v-if="suffix" class="fn-input-suffix">{{ suffix }}</span>
    <button
      v-if="afterButton"
      type="button"
      class="fn-input-after-button"
      :aria-label="afterButton.ariaLabel || afterButton.text"
      :aria-busy="afterButton.loading || undefined"
      :disabled="disabled || afterButton.disabled || afterButton.loading"
      @click.stop="handleAfterButtonClick"
    >
      <span v-if="afterButton.loading" class="fn-input-after-button-spinner" aria-hidden="true"></span>
      <span>{{ afterButton.text }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs, type CSSProperties } from "vue";
import { X } from "@lucide/vue";

defineOptions({ name: "FnInput", inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string | number;
    disabled?: boolean;
    clear?: boolean;
    placeholder?: string;
    type?: string;
    multiline?: boolean;
    prefix?: string;
    suffix?: string;
    afterButton?: { text: string; ariaLabel?: string; disabled?: boolean; loading?: boolean };
  }>(),
  { type: "text", clear: false },
);
const emit = defineEmits<{
  "update:modelValue": [value: string | number | undefined];
  blur: [event: FocusEvent];
  "after-button-click": [event: MouseEvent];
}>();
const attrs = useAttrs();
const inputElement = ref<HTMLInputElement | HTMLTextAreaElement>();
const canClear = computed(() => props.clear && !props.disabled && props.modelValue !== undefined && props.modelValue !== "");
const grouped = computed(() => Boolean(props.prefix || props.suffix || props.afterButton));
const wrapperStyle = computed(() => {
  const style = attrs.style as CSSProperties | string | undefined;
  if (typeof style === "string") return style;
  return style && typeof style === "object" ? { width: style.width, minWidth: style.minWidth, maxWidth: style.maxWidth, flex: style.flex } : undefined;
});
const ariaLabel = computed(() => {
  const externalLabel = attrs["aria-label"];
  return typeof externalLabel === "string" ? externalLabel : props.placeholder;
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

function handleAfterButtonClick(event: MouseEvent): void {
  if (props.disabled || props.afterButton?.disabled || props.afterButton?.loading) return;
  emit("after-button-click", event);
}
</script>

<style lang="less">
.fn-input-wrapper {
  position: relative;
  width: 100%;
  min-width: 0;

  &--grouped {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    overflow: hidden;
    border: 1px solid var(--fn-color-border, #d0d5dd);
    border-radius: var(--fn-border-radius);
    background: var(--fn-color-bg-container, #fff);
    transition:
      border-color var(--fn-focus-duration, 120ms) ease-out,
      box-shadow var(--fn-focus-duration, 120ms) ease-out;

    &:focus-within {
      border-color: var(--fn-color-primary, #1677ff);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--fn-color-primary, #1677ff) 10%, transparent);
    }

    @media (forced-colors: active) {
      &:focus-within {
        outline: 2px solid Highlight;
      }
    }
  }

  &--disabled.fn-input-wrapper--grouped {
    background: var(--fn-color-fill-secondary, #f2f4f7);
  }

  .fn-input-prefix,
  .fn-input-suffix {
    flex: none;
    padding: 0 10px;
    color: var(--fn-color-text, #344054);
    white-space: nowrap;
  }

  .fn-input-after-button {
    display: inline-flex;
    flex: none;
    min-height: var(--fn-control-height, 32px);
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 12px;
    border: 0;
    border-left: 1px solid var(--fn-color-border, #d0d5dd);
    color: var(--fn-color-text, #344054);
    background: var(--fn-color-fill-secondary, #f2f4f7);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;

    &:hover:not(:disabled) {
      color: var(--fn-color-primary, #1677ff);
      background: color-mix(in srgb, var(--fn-color-primary, #1677ff) 8%, var(--fn-color-bg-container, #fff));
    }

    outline: 2px solid transparent;
    outline-offset: -2px;
    transition: outline-color var(--fn-focus-duration, 120ms) ease-out;

    @media (forced-colors: active) {
      &:not(:focus-visible) {
        outline: none;
      }
    }

    &:focus-visible {
      position: relative;
      z-index: 1;
      outline-color: var(--fn-color-primary, #1677ff);
    }

    &:disabled {
      color: var(--fn-color-text-tertiary, #98a2b1);
      cursor: not-allowed;
    }
  }

  .fn-input-after-button-spinner {
    width: 13px;
    height: 13px;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: fn-input-after-button-spin 700ms linear infinite;
  }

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
    border-radius: var(--fn-border-radius);
    color: var(--fn-color-text-secondary, #536176);
    background: transparent;
    cursor: pointer;
    scale: 1;

    &:hover {
      color: var(--fn-color-text, #172033);
      background: var(--fn-color-fill-secondary, #edf0f4);
    }
    outline: 2px solid transparent;
    outline-offset: 1px;
    transition: outline-color var(--fn-focus-duration, 120ms) ease-out;

    @media (forced-colors: active) {
      &:not(:focus-visible) {
        outline: none;
      }
    }

    &:focus-visible {
      outline-color: var(--fn-color-primary, #1677ff);
    }
  }

  .fn-input-clear-enter-active,
  .fn-input-clear-leave-active {
    transition:
      opacity var(--fn-focus-duration, 120ms) ease,
      scale var(--fn-focus-duration, 120ms) ease;
  }

  .fn-input-clear-enter-from,
  .fn-input-clear-leave-to {
    opacity: 0;
    scale: 0.8;
  }

  @media (prefers-reduced-motion: reduce) {
    .fn-input-clear-enter-active,
    .fn-input-clear-leave-active {
      transition: none;
    }
  }

  &--multiline .fn-input-clear {
    top: 6px;
    transform: none;
  }

  &--grouped .fn-input-clear {
    position: static;
    flex: none;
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
  border-radius: var(--fn-border-radius);
  outline: none;
  color: var(--fn-color-text, #344054);
  background: var(--fn-color-bg-container, #fff);
  font: inherit;
  transition:
    border-color var(--fn-focus-duration, 120ms) ease-out,
    box-shadow var(--fn-focus-duration, 120ms) ease-out;

  &[type="number"]:not(.fn-input--has-clear) {
    padding-right: 2px;
  }

  &--has-clear {
    padding-right: 36px;
  }

  .fn-input-wrapper--grouped & {
    flex: 1;
    width: 0;
    min-width: 0;
    border: 0;
    border-radius: 0;
    background: transparent;

    &:focus {
      border-color: transparent;
      box-shadow: none;
    }

    &:disabled {
      background: transparent;
    }

    &--has-clear {
      padding-right: 10px;
    }
  }

  &:focus {
    border-color: var(--fn-color-primary, #1677ff);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--fn-color-primary, #1677ff) 10%, transparent);
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline: 2px solid Highlight;
    }
  }

  &:disabled {
    color: var(--fn-color-text-tertiary, #98a2b1);
    background: var(--fn-color-fill-secondary, #f2f4f7);
    cursor: not-allowed;
  }
}

@keyframes fn-input-after-button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
