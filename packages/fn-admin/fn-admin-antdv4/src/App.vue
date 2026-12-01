<script setup lang="ts">
import { computed } from "vue";
import { App as AntApp, ConfigProvider, theme as antTheme } from "ant-design-vue";
import { FnConfigProvider } from "@fast-crud/fast-crud-next";
import { adminPreferences } from "@fast-crud/fn-admin-shared/preferences";
import AdminLayout from "./layouts/AdminLayout.vue";
import { antdvThemePreferences } from "./theme-preferences";
import { useAntdvTheme } from "@fast-crud/fast-crud-next/theme/antdv";

defineOptions({ name: "AntdvApp" });

const antThemeConfig = computed(() => ({
  algorithm: adminPreferences.dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
  token: { colorPrimary: antdvThemePreferences.primaryColor },
}));
</script>

<template>
  <ConfigProvider :theme="antThemeConfig">
    <AntApp>
      <FnConfigProvider :theme="useAntdvTheme">
        <AdminLayout />
      </FnConfigProvider>
    </AntApp>
  </ConfigProvider>
</template>
