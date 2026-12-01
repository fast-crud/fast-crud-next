<template>
  <span class="fn-dict-tag" :class="{ 'fn-dict-tag--tags': type === 'tag' }">
    <template v-if="items.length === 0">{{ emptyText }}</template>
    <template v-else-if="type === 'text'">{{ items.map((item) => item.label).join(separator) }}</template>
    <template v-else>
      <TransitionGroup name="fn-dict-tag" tag="span" class="fn-dict-tag-list">
        <FnTag v-for="item in items" :key="typeof item.value + ':' + item.value" :color="item.color">
          <span class="fn-dict-tag-content">
            <FnIcon v-if="item.icon" :icon="item.icon" />
            <span>{{ item.label }}</span>
          </span>
        </FnTag>
      </TransitionGroup>
    </template>
  </span>
</template>

<script setup lang="tsx">
import { computed } from "vue";
import FnIcon from "../icon/fn-icon.vue";
import FnTag from "./fn-tag.vue";
import type { FnOptionValue, FnSelectOption } from "../selection/types";

defineOptions({ name: "FnDictTag" });

const props = withDefaults(
  defineProps<{
    modelValue?: FnOptionValue | FnOptionValue[];
    options?: Array<FnSelectOption & { color?: string }>;
    type?: "tag" | "text";
    separator?: string;
    color?: string;
    autoColor?: boolean;
    emptyText?: string;
  }>(),
  { options: () => [], type: "tag", separator: "、", emptyText: "—" },
);

const palette = ["tag-blue", "tag-green", "tag-cyan", "tag-teal", "tag-indigo", "tag-pink", "tag-violet", "tag-orange"] as const;

function colorForValue(value: FnOptionValue): string {
  let hash = 0;
  for (const char of String(value)) {
    hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  }
  return palette[hash % palette.length];
}

const items = computed(() => {
  const values = Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue];
  return values
    .filter((value): value is FnOptionValue => value != null && value !== "")
    .map((value) => {
      const option = props.options.find((item) => item.value === value) ?? props.options.find((item) => String(item.value) === String(value));
      const color = option?.color ?? props.color ?? (props.autoColor && props.type === "tag" ? colorForValue(value) : undefined);
      return { value, label: option?.label ?? String(value), color, icon: option?.icon };
    });
});
</script>

<style lang="less">
.fn-dict-tag {
  &.fn-dict-tag--tags {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  .fn-dict-tag-list {
    position: relative;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  .fn-dict-tag-enter-active,
  .fn-dict-tag-leave-active {
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  .fn-dict-tag-enter-from,
  .fn-dict-tag-leave-to {
    opacity: 0;
    transform: scale(0.86);
  }

  .fn-dict-tag-leave-active {
    position: absolute;
    pointer-events: none;
  }

  .fn-dict-tag-content {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    .fn-dict-tag-enter-active,
    .fn-dict-tag-leave-active {
      transition: none;
    }
  }
}
</style>
