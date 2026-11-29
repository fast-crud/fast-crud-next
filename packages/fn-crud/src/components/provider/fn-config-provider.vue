<template>
  <FnModalProvider class="fn-config-provider">
    <FnNotificationHost />
    <slot />
  </FnModalProvider>
</template>

<script setup lang="tsx">
import FnModalProvider from "../overlay/fn-modal-provider.vue";
import FnNotificationHost from "../feedback/fn-notification-host.vue";
import { provideFnUiServices } from "./context.ts";

const props = defineProps<{ theme?: () => void }>();
props.theme?.();
provideFnUiServices();
</script>
