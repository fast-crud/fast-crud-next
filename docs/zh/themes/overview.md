# 主题集成

FnCrud 使用 `--fn-*` CSS 变量。应用可直接覆写 token，也可以选择与宿主 UI 一致的适配器。

包根入口会加载默认 token。需要单独加载默认变量时，可导入 `@fast-crud/fast-crud-next/theme/tokens.css`。Ant Design Vue、Element Plus 和 Naive UI 均为可选 peer 依赖，应用只需安装所选宿主。

## 直接覆盖主题变量

在应用的全局样式中设置主题变量。切换明暗模式时，建议同时检查文字、背景、边框和主色。

```css
:root {
  --fn-color-primary: #146d62;
  --fn-color-text: #18332f;
  --fn-color-bg-container: #ffffff;
  --fn-color-bg-elevated: #f7fbfa;
  --fn-color-border: #cddbd8;
}

:root.dark {
  --fn-color-primary: #56c5b6;
  --fn-color-text: #e1eeeb;
  --fn-color-bg-container: #172825;
  --fn-color-bg-elevated: #203531;
  --fn-color-border: #405952;
}
```

FnCrud 的普通矩形控件使用 `--fn-border-radius`，各宿主适配器会映射宿主的通用圆角，也可以在应用中直接覆盖该变量。`FnCheckbox` 使用宿主复选框圆角（Ant Design Vue 的 `borderRadiusSM`、Element Plus 的 checkbox radius、Naive UI 的 `borderRadiusSmall`），通过 `--fn-checkbox-border-radius` 单独适配。`FnTag` 优先使用专用的 `--fn-tag-border-radius`，未提供时回退到通用圆角。圆形、胶囊形和全屏边缘等特殊形状仍按组件结构呈现。

确认对话框和下拉菜单使用 `--fn-color-bg-elevated` 作为面板背景。`link` 模式的危险按钮使用 `--fn-color-error` 作为文字颜色，默认背景透明。FnModal、FnDrawer、下拉菜单及 Tooltip/Popover 在配置提供器内跟随最近 Provider 的主题变量，独立使用时挂载到 `body`。

| 宿主 | 导入与调用 | 初始化位置 |
| --- | --- | --- |
| Ant Design Vue | 从 `@fast-crud/fast-crud-next/theme/antdv` 导入 `useAntdvTheme`，作为 `FnConfigProvider` 的 `theme` 属性传入。 | Ant Design Vue 的 `ConfigProvider` 后代。 |
| Element Plus | 从 `@fast-crud/fast-crud-next/theme/element` 导入 `useElementTheme`，作为 `FnConfigProvider` 的 `theme` 属性传入。 | `FnConfigProvider` 初始化时设置映射所需的根元素标记。 |
| Naive UI | 从 `@fast-crud/fast-crud-next/theme/naive` 导入 `useNaiveTheme`，作为 `FnConfigProvider` 的 `theme` 属性传入。 | `NConfigProvider` 的后代。 |

三套 [Admin](../demos/admin.md) 分别展示初始化方式。页面仍由 `FnConfigProvider` 提供 FnCrud 的弹窗与通知上下文。

## Tooltip 的配色

`FnTooltip` 和表格的 `cell.tooltip` 默认使用黑底白字。`--fn-tooltip-bg` 同时控制浮层和箭头的背景，`--fn-tooltip-text` 控制文字颜色。在应用的全局样式中为 `body` 设置这些变量，即可覆盖挂载到 `body` 的 Tooltip 配色。

## 消息与通知的样式

内置 Message 和 Notification 随主题适配器更新圆角、背景和状态色。

- **Ant Design Vue** 使用 `borderRadiusLG` 作为卡片圆角，通知关闭按钮使用 `borderRadiusSM`。
- **Element Plus** 的 Message 使用基础圆角和各状态的浅底色。Notification 使用通知圆角，默认 `8px`，可在根元素覆盖 `--el-notification-radius`。
- **Naive UI** 使用 `borderRadius` 和 `popoverColor`，状态图标使用对应的主题色。

应用也可直接设置 `--fn-feedback-border-radius` 和 `--fn-feedback-bg`。[消息与通知示例](../demos/admin.md#从哪里看起)

## Ant Design Vue

适配器在 `FnConfigProvider` 初始化时从 Ant Design Vue 的 `ConfigProvider` 上下文读取 token。

```vue
<script setup lang="ts">
import { ConfigProvider, theme as antTheme } from 'ant-design-vue'
import { FnConfigProvider } from '@fast-crud/fast-crud-next'
import { useAntdvTheme } from '@fast-crud/fast-crud-next/theme/antdv'
import CrudPage from './CrudPage.vue'
</script>

<template>
  <ConfigProvider :theme="{ algorithm: antTheme.defaultAlgorithm }">
    <FnConfigProvider :theme="useAntdvTheme">
      <CrudPage />
    </FnConfigProvider>
  </ConfigProvider>
</template>
```

外层切换 `theme.defaultAlgorithm` 或 `theme.darkAlgorithm` 时，适配器会跟随更新 Fn token。Ant Design Vue 只作为主题适配器的可选 peer dependency，默认 FnCrud 入口不加载它。

## Element Plus

在应用入口加载 `element-plus/dist/index.css`。主题子路径会加载 Element Plus CSS 变量映射，`useElementTheme()` 会设置根元素的 `data-fn-theme="element"`。

```vue
<script setup lang="tsx">
import { FnConfigProvider } from '@fast-crud/fast-crud-next'
import { useElementTheme } from '@fast-crud/fast-crud-next/theme/element'
import CrudPage from './CrudPage.vue'

</script>

<template>
  <FnConfigProvider :theme="useElementTheme"><CrudPage /></FnConfigProvider>
</template>
```

FnCrud 从 Element Plus 的 `--el-*` 变量读取对应颜色、圆角和控件高度。Element Plus Admin 加载 `element-plus/theme-chalk/dark/css-vars.css`，并在根元素切换 `.dark`，让页面和浮层共享同一套暗色变量。

## Naive UI

适配器会在 `FnConfigProvider` setup 中调用 `useThemeVars()`，因此它必须位于 `NConfigProvider` 后代。读取到的响应式变量会随宿主主题变化而更新。

```vue
<script setup lang="ts">
import { darkTheme, NConfigProvider } from 'naive-ui'
import { FnConfigProvider } from '@fast-crud/fast-crud-next'
import { useNaiveTheme } from '@fast-crud/fast-crud-next/theme/naive'
import CrudPage from './CrudPage.vue'
</script>

<template>
  <NConfigProvider :theme="darkTheme">
    <FnConfigProvider :theme="useNaiveTheme">
      <CrudPage />
    </FnConfigProvider>
  </NConfigProvider>
</template>
```

Naive UI 只作为主题适配器的可选 peer dependency，默认 FnCrud 入口不加载它。为外层 `NConfigProvider` 切换 `darkTheme` 和 `null` 即可验证 FnCrud 的按钮、输入框和表格随主题变化。
