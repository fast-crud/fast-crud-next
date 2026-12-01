<template>
  <FnInput
    v-bind="{ ...$attrs, ...props }"
    type="number"
    @update:model-value="updateModelValue"
    @blur="emit('blur', $event)"
    @after-button-click="emit('after-button-click', $event)"
  />
</template>

<script setup lang="tsx">
import FnInput from "./fn-input.vue";

defineOptions({ name: "FnInputNumber", inheritAttrs: false });

const props = defineProps<{
  modelValue?: number;
  disabled?: boolean;
  clear?: boolean;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  afterButton?: { text: string; ariaLabel?: string; disabled?: boolean; loading?: boolean };
}>();

const emit = defineEmits<{
  "update:modelValue": [value: number | undefined];
  blur: [event: FocusEvent];
  "after-button-click": [event: MouseEvent];
}>();

function updateModelValue(value: string | number | undefined): void {
  emit("update:modelValue", typeof value === "number" ? value : undefined);
}
</script>
