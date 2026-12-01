<script setup lang="ts">
import { computed, h, ref, watch } from "vue";
import type { CSSProperties } from "vue";
import { RouterView, useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { Avatar, Breadcrumb, Button, Drawer, Dropdown, Layout, Menu, Space, Tag } from "ant-design-vue";
import { FnButton } from "@fast-crud/fast-crud-next";
import type { VNode } from "vue";
import { Bell, Check, Languages, Moon, Palette, PanelLeftClose, PanelLeftOpen, Sun } from "@lucide/vue";
import { adminPreferences, toggleAdminLanguage, toggleAdminTheme } from "@fast-crud/fn-admin-shared/preferences";
import type { AdminMenuMessageKey } from "../locale";
import { adminMenuConfig, type AdminPageConfig } from "../router/config";
import DemoSource from "@fast-crud/fn-admin-shared/components/DemoSource.vue";
import { antdvThemeColors, antdvThemePreferences, setAntdvThemeColor } from "../theme-preferences";

defineOptions({ name: "AntdvAdminLayout" });

const route = useRoute();
const router = useRouter();
const { t } = useI18n({ useScope: "global" });
const collapsed = ref(false);
const themeColorDrawerOpen = ref(false);
const selectedKeys = computed(() => [route.path]);
const openKeys = ref<string[]>([]);
const themeStyle = computed<CSSProperties>(() => ({ "--admin-primary-color": antdvThemePreferences.primaryColor }));
watch(
  () => route.path,
  (path) => {
    const category = path.match(/^\/crud\/([^/]+)\//)?.[1];
    if (category) openKeys.value = [...new Set([...openKeys.value, "crud", `crud-${category}`])];
  },
  { immediate: true },
);
type AdminMenuItem = { key: string; label: string; disabled?: boolean; icon?: () => VNode; children?: AdminMenuItem[] };
function toMenuItems(config: AdminPageConfig[]): AdminMenuItem[] {
  return config.map(({ key, titleKey, icon, disabled, children }) => ({
    key,
    label: t(`menu.${titleKey}`),
    disabled,
    icon: icon ? () => h(icon, { width: "1em", height: "1em" }) : undefined,
    children: children ? toMenuItems(children) : undefined,
  }));
}
const items = computed(() => toMenuItems(adminMenuConfig));
const currentTitle = computed(() => {
  const titleKey = route.meta.titleKey as AdminMenuMessageKey | undefined;
  return t(`menu.${titleKey ?? "dashboard"}`);
});
function onMenuClick({ key }: { key: string | number }): void {
  const path = String(key);
  if (path.startsWith("/")) void router.push(path);
}
</script>

<template>
  <Layout class="admin-shell" :class="{ dark: adminPreferences.dark }" :style="themeStyle">
    <Layout.Sider v-model:collapsed="collapsed" collapsible :trigger="null" breakpoint="lg" class="admin-sider">
      <div class="brand">
        <div class="brand-mark">F</div>
        <span v-if="!collapsed">FN ADMIN</span>
      </div>
      <div class="admin-menu-scroll">
        <Menu v-model:open-keys="openKeys" :selected-keys="selectedKeys" :items="items" mode="inline" theme="dark" @click="onMenuClick" />
      </div>
      <div v-if="!collapsed" class="sider-foot"><span class="status-dot"></span>{{ t("layout.serviceStatus") }}</div>
    </Layout.Sider>
    <Layout style="height: 100vh">
      <Layout.Header class="admin-header">
        <div class="header-left">
          <Button
            type="text"
            class="collapse-button"
            :icon="h(collapsed ? PanelLeftOpen : PanelLeftClose, { width: '1em', height: '1em' })"
            :title="collapsed ? t('layout.expandMenu') : t('layout.collapseMenu')"
            @click="collapsed = !collapsed"
          /><Breadcrumb
            ><Breadcrumb.Item>{{ t("layout.console") }}</Breadcrumb.Item
            ><Breadcrumb.Item>{{ currentTitle }}</Breadcrumb.Item></Breadcrumb
          >
        </div>
        <Space class="header-actions" align="center" size="middle">
          <FnButton type="text" :icon="Bell" :tooltip="t('layout.notifications')" />
          <Dropdown :trigger="['click']">
            <FnButton type="text" :icon="Languages" :text="adminPreferences.language === 'zh' ? '中文' : 'EN'" :tooltip="t('layout.switchLanguage')" />
            <template #overlay>
              <Menu :selected-keys="[adminPreferences.language]" selectable @click="({ key }) => key !== adminPreferences.language && toggleAdminLanguage()">
                <Menu.Item key="zh">中文</Menu.Item>
                <Menu.Item key="en">English</Menu.Item>
              </Menu>
            </template> </Dropdown
          >
          <FnButton
            type="text"
            class="theme-color-button"
            :icon="Palette"
            :tooltip="t('layout.switchThemeColor')"
            aria-haspopup="dialog"
            :aria-expanded="themeColorDrawerOpen"
            :click="() => (themeColorDrawerOpen = true)"
          />
          <FnButton type="text" :icon="adminPreferences.dark ? Sun : Moon" :tooltip="t('layout.toggleTheme')" :click="toggleAdminTheme" />
          <Tag class="product-tag">ANTDV 4</Tag>
          <Avatar size="small" :style="{ backgroundColor: antdvThemePreferences.primaryColor }">F</Avatar>
          <span class="user-name">{{ t("layout.administrator") }}</span>
        </Space>
      </Layout.Header>
      <Layout.Content class="admin-content" :class="{ 'admin-content--full': route.path.startsWith('/crud/') }"><RouterView /></Layout.Content>
      <Layout.Footer class="admin-footer">{{ t("layout.footer") }}</Layout.Footer>
    </Layout>
  </Layout>
  <Drawer
    v-model:open="themeColorDrawerOpen"
    class="antdv-theme-color-drawer"
    placement="right"
    :width="320"
    :title="t('layout.switchThemeColor')"
    :style="themeStyle"
  >
    <div class="theme-color-grid">
      <button
        v-for="option in antdvThemeColors"
        :key="option.value"
        class="theme-color-option"
        :class="{ 'theme-color-option--selected': antdvThemePreferences.primaryColor === option.value }"
        type="button"
        :aria-label="t(`layout.themeColors.${option.name}`)"
        :aria-pressed="antdvThemePreferences.primaryColor === option.value"
        @click="setAntdvThemeColor(option.value)"
      >
        <span class="theme-color-swatch" :style="{ backgroundColor: option.value }" aria-hidden="true">
          <Check v-if="antdvThemePreferences.primaryColor === option.value" width="1.2em" height="1.2em" aria-hidden="true" />
        </span>
        <span>{{ t(`layout.themeColors.${option.name}`) }}</span>
      </button>
    </div>
  </Drawer>
  <DemoSource :key="route.path" :path="route.path" />
</template>

<style lang="less">
.admin-shell {
  height: 100vh;
  background: #f5f7fb;
  &.dark {
    background: #141414;
    color: rgba(255, 255, 255, 0.85);
  }
  .admin-sider {
    box-shadow: 1px 0 0 rgba(0, 0, 0, 0.08);
    z-index: 3;

    .ant-layout-sider-children {
      display: flex;
      flex-direction: column;
    }
  }
  .brand {
    flex-shrink: 0;
    height: 64px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 20px;
    color: #fff;
    font-weight: 700;
    letter-spacing: 0.08em;
    white-space: nowrap;
  }
  .brand-mark {
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: var(--admin-primary-color);
    font-size: 17px;
  }
  .admin-menu-scroll {
    flex: 1;
    min-height: 0;
    overflow: hidden auto;
    overscroll-behavior-y: contain;
  }
  .sider-foot {
    flex-shrink: 0;
    padding: 18px 20px;
    color: rgba(255, 255, 255, 0.55);
    font-size: 12px;
  }
  .status-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: 7px;
    border-radius: 50%;
    background: #52c41a;
  }
  .admin-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 64px;
    padding: 0 24px;
    background: #fff;
    border-bottom: 1px solid #e6eaf0;
  }
  .header-left {
    display: flex;
    align-items: center;
    gap: 18px;
    min-width: 0;
  }
  .collapse-button {
    font-size: 17px;
  }
  .header-actions {
    align-items: center;

    .ant-space-item {
      display: inline-flex;
      align-items: center;
    }
    .fn-button-text {
      color: var(--fn-color-text);

      &:hover:not(:disabled) {
        background: var(--fn-color-fill-secondary);
      }
    }
    .fn-button.theme-color-button {
      width: auto;
      padding-inline: 12px;

      &::after {
        content: "";
        width: 10px;
        height: 10px;
        flex: none;
        border-radius: 50%;
        background: var(--admin-primary-color);
      }
    }
  }
  .product-tag {
    color: var(--admin-primary-color);
    border-color: color-mix(in srgb, var(--admin-primary-color) 28%, transparent);
    background: color-mix(in srgb, var(--admin-primary-color) 10%, transparent);
  }
  .user-name {
    color: #344054;
    font-size: 13px;
  }
  .admin-content {
    display: flex;
    flex-direction: column;
    padding: 24px;
    min-height: calc(100vh - 112px);
    overflow: auto;
  }
  .admin-content--full {
    min-height: 0;
    padding: 0;
    overflow: hidden;
  }
  &.dark .admin-header {
    color: rgba(255, 255, 255, 0.85);
    background: #141414;
    border-color: #303030;
  }
  &.dark .admin-footer {
    color: rgba(255, 255, 255, 0.45);
  }
  .admin-footer {
    padding: 12px 24px;
    color: #98a2b3;
    font-size: 12px;
    text-align: right;
    background: transparent;
  }
  @media (max-width: 720px) {
    .admin-content:not(.admin-content--full) {
      padding: 16px;
    }
    .user-name {
      display: none;
    }
  }
}
.antdv-theme-color-drawer {
  .theme-color-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px 12px;
  }
  .theme-color-option {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    gap: 9px;
    padding: 8px 4px;
    border: 0;
    border-radius: 8px;
    color: var(--fn-color-text, #1d2939);
    background: transparent;
    cursor: pointer;
    font: inherit;
    transition:
      color 140ms ease,
      background-color 140ms ease;

    &:hover {
      background: var(--fn-color-bg-elevated, #f5f5f5);
    }
    &:focus-visible {
      outline: 2px solid var(--admin-primary-color);
      outline-offset: 2px;
    }
    &--selected {
      color: var(--admin-primary-color);
      font-weight: 600;

      .theme-color-swatch {
        outline: 2px solid var(--admin-primary-color);
        outline-offset: 3px;
      }
    }
  }
  .theme-color-swatch {
    display: grid;
    width: 42px;
    height: 42px;
    flex: 0 0 auto;
    place-items: center;
    border-radius: 9px;
    color: #fff;
    box-shadow: 0 1px 3px rgba(16, 24, 40, 0.18);
  }
}
</style>
