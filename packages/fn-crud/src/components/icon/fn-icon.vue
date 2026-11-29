<script setup lang="tsx">
import { computed, resolveDynamicComponent, type Component, type PropType } from "vue";
import { Icon as IconifyIcon } from "@iconify/vue";
import type { FnIconProps } from "./types";

defineOptions({ name: "FnIcon" });

const props = defineProps({
  icon: { type: [String, Object, Function] as PropType<FnIconProps["icon"]>, required: true },
  size: { type: [Number, String], default: "1em" },
});

const iconSize = computed(() => (typeof props.size === "number" ? `${props.size}px` : props.size));
const iconType = computed(() => {
  if (typeof props.icon !== "string") return "component";
  if (/^https?:\/\//.test(props.icon)) return "image";
  if (props.icon.startsWith("svg:")) return "svg";
  if (props.icon.includes(":")) return "iconify";
  return "component";
});
const iconComponent = computed<Component | string>(() => {
  if (typeof props.icon !== "string") return props.icon;
  return resolveDynamicComponent(props.icon) as Component | string;
});
const iconifyName = computed(() => (typeof props.icon === "string" ? props.icon : ""));
const svgSymbol = computed(() => (typeof props.icon === "string" ? props.icon.slice(4) : ""));
</script>

<template>
  <span class="fn-icon">
    <img v-if="iconType === 'image'" class="fn-icon-image" :src="String(icon)" :style="{ width: iconSize, height: iconSize }" alt="" />
    <svg v-else-if="iconType === 'svg'" class="fn-icon-svg" :style="{ width: iconSize, height: iconSize }" aria-hidden="true">
      <use :href="`#${svgSymbol}`" :xlink:href="`#${svgSymbol}`" />
    </svg>
    <IconifyIcon v-else-if="iconType === 'iconify'" class="fn-iconify" :icon="iconifyName" :width="iconSize" :height="iconSize" :ssr="true" aria-hidden="true" />
    <component :is="iconComponent" v-else-if="typeof iconComponent !== 'string'" :size="size" />
  </span>
</template>

<style lang="less">
.fn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  .fn-icon-image {
    display: block;
    object-fit: contain;
  }
  .fn-icon-svg {
    display: block;
    fill: currentColor;
  }
  .fn-iconify {
    display: block;
  }
}
</style>
