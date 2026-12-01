<template>
  <span class="fn-copyable">
    <FnButtonBase type="link" :icon="Copy" :text="label || String(text) || t('fnCrud.components.copy')" :tooltip="t('fnCrud.components.copy')" @click.stop="copy" />
  </span>
</template>

<script setup lang="tsx">
import { Copy } from "@lucide/vue";
import { inject, onBeforeUnmount } from "vue";
import FnButtonBase from "../button/fn-button-base.vue";
import { fnCrudContext, fnUiServicesKey } from "../provider/context";

defineOptions({ name: "FnCopyable" });

const props = defineProps<{ text: string | number; label?: string }>();
const emit = defineEmits<{ copy: [text: string]; error: [error: unknown] }>();
const services = inject(fnUiServicesKey, undefined);
const t = (key: string) => fnCrudContext.t(key);
let copying = false;
let active = true;

onBeforeUnmount(() => {
  active = false;
});

async function copy() {
  if (copying) return;
  copying = true;
  const text = String(props.text);
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    if (!active) return;
    services?.message.error({ content: t("fnCrud.components.copyFailed") });
    emit("error", error);
    return;
  } finally {
    copying = false;
  }
  if (!active) return;
  services?.message.success({ content: t("fnCrud.components.copied") });
  emit("copy", text);
}
</script>

<style lang="less">
.fn-copyable {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
}
</style>
