<template>
  <FnModalProvider class="fn-config-provider">
    <div :id="overlayId" class="fn-config-provider-overlays" />
    <FnNotificationHost />
    <slot />
  </FnModalProvider>
</template>

<script setup lang="tsx">
import { provide, useId } from "vue";
import FnModalProvider from "../overlay/fn-modal-provider.vue";
import FnNotificationHost from "../feedback/fn-notification-host.vue";
import { fnOverlayTargetKey, provideFnUiServices } from "./context.ts";

defineOptions({ name: "FnConfigProvider" });

const props = defineProps<{ theme?: () => void }>();
props.theme?.();
provideFnUiServices();
const overlayId = `fn-config-provider-overlays-${useId()}`;
provide(fnOverlayTargetKey, `[id=${JSON.stringify(overlayId)}]`);
</script>

<style lang="less">
.fn-config-provider-overlays {
  display: contents;
}
</style>
