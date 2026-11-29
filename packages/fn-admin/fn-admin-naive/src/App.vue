<script setup lang="ts">
import { darkTheme, NConfigProvider, NMessageProvider } from "naive-ui";
import { FnConfigProvider } from "@fast-crud/fast-crud-next";
import AdminLayout from "./layouts/AdminLayout.vue";
import { useNaiveTheme } from "@fast-crud/fast-crud-next/theme/naive";
import { adminPreferences } from "@fast-crud/fn-admin-shared/preferences";

defineOptions({ name: "NaiveApp" });
</script>

<template>
  <NConfigProvider :theme="adminPreferences.dark ? darkTheme : null">
    <NMessageProvider>
      <FnConfigProvider :theme="useNaiveTheme"><AdminLayout /></FnConfigProvider>
    </NMessageProvider>
  </NConfigProvider>
</template>
