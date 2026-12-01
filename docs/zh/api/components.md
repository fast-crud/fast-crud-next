# 基础组件

`FnTag` 采用 Ant Design Vue Tag 的描边和间距。Ant Design Vue 主题通过 `useAntdvTheme` 提供状态文字、背景、边框和小圆角的主题值。Naive UI 和 Element Plus 继续使用各自映射的语义色和字号。

基础组件从 `@fast-crud/fast-crud-next` 导入，可以独立使用，也可以用作 CRUD 字段的组件。

## FnCopyable

`FnCopyable` 显示带复制图标的按钮。点击按钮或通过键盘激活时，组件将 `text` 写入剪贴板。在 `FnConfigProvider` 中，复制结果通过 Message 弹出提示。成功时显示「已复制」，失败时显示「复制失败」。

| 属性或事件 | 类型 | 说明 |
| --- | --- | --- |
| `text` | `string \| number` | 必填。复制时将数字转为字符串。 |
| `label` | `string` | 可选。默认显示 `text`，空字符串显示「复制」。 |
| `copy` | `(text: string) => void` | 写入成功后发出，参数为写入的文本。 |
| `error` | `(error: unknown) => void` | 剪贴板不可用或写入失败时发出。 |

```vue
<script setup lang="tsx">
import { FnConfigProvider, FnCopyable } from "@fast-crud/fast-crud-next";
</script>

<template>
  <FnConfigProvider>
    <FnCopyable text="ORD-1001" label="复制订单号" />
  </FnConfigProvider>
</template>
```

Admin 的 `/crud/component/text` 在普通文本和数字输入列的 `cell.component` 中演示如何用 `component.vModel: "text"` 将单元格值绑定到 `text`。复制使用浏览器 Clipboard API，通常需要 HTTPS 或 localhost。

## 其他基础组件

复选框、单选框、按钮组、Tabs、选择器、标签和校验提示的状态变化使用轻量过渡。系统开启「减少动态效果」后，这些过渡会即时完成。

控件的焦点提示默认用 120 毫秒淡入和淡出。开启系统的「减少动态效果」后，焦点提示会即时切换。可在 Admin 组件对比页按 Tab 和 Shift+Tab 查看效果。

| 组件                           | 值与事件                                                                                                  | 常用属性                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FnInput`                      | `v-model` 绑定字符串或数字，`blur` 收到失焦事件，后置按钮点击时发出 `after-button-click` 并提供鼠标事件。 | `type` 默认 `text`。设置 `type="number"` 后更新值为数字，清空时为 `undefined`。设置 `clear` 后，有值且未禁用、非只读时显示清除按钮，文本清空为 `''`。`multiline` 渲染文本域，支持 `clear`。可通过原生 `aria-label` 提供控件名称。`prefix` 和 `suffix` 显示前后缀文本。`afterButton` 设置后置按钮，接受 `text`、`ariaLabel`、`disabled` 和 `loading`。 |
| `FnInputNumber`               | `v-model` 绑定 `number \| undefined`，`blur` 收到失焦事件，后置按钮点击时发出 `after-button-click` 并提供鼠标事件。 | 固定使用 `type="number"`。支持 `min`、`max`、`step` 等原生数字输入属性，以及 `FnInput` 的清除、前后缀和后置按钮属性。 |
| `FnCheckbox`                   | `v-model` 绑定布尔值，`change` 接收 `(checked, event)`。                                                  | `label` 显示可点击的标签文字，`text` 为无文字的复选框命名。`indeterminate` 设置半选，`disabled` 禁用。                                                                                                                                                                                                                                                |
| `FnSwitch`                     | `v-model` 绑定布尔值，默认 `false`。`change` 接收 `(checked, event)`。                                    | `label` 提供开关的可访问名称，`disabled` 禁用。`checkedLabel` 和 `uncheckedLabel` 在开关内显示选中、未选中的短文案，宽度随文案适配。                                                                                                                                                                                                                  |
| `FnRadio`                      | `v-model` 绑定当前选项，`change` 接收 `(value, event)`。                                                  | 必填 `value` 为字符串、数字或布尔值。同组使用同一个 `name`。`label` 提供选项名称。                                                                                                                                                                                                                                                                    |
| `FnRadioGroup`                 | `v-model` 绑定单个值。                                                                                    | `options` 接受含 `value`、`label` 的数组。可对整组或单个选项设置 `disabled`。                                                                                                                                                                                                                                                                         |
| `FnCheckboxGroup`              | `v-model` 更新选中值数组。                                                                                | `options` 与单选组用法相同。                                                                                                                                                                                                                                                                                                                          |
| `FnSelect`                     | `v-model` 绑定单个值。启用 `multiple` 后绑定数组，并将已选项显示为可移除的标签。                          | `label` 可为控件和选项列表命名。输入文字筛选 `options`。启用 `clearable` 且有可清空的选项时，鼠标悬停在控件上会在展开图标的位置显示清空按钮。在 FnSearch 中默认宽度为 100px，在 FnForm 中默认宽度为 100%。                                                                                                                                            |
| `FnDictTag`                    | 用 `options` 格式化单个值或值数组。                                                                       | 默认显示标签。`autoColor` 启用自动染色。`type="text"` 显示纯文本，`separator` 控制文本分隔符。                                                                                                                                                                                                                                                        |
| `FnTag`                        | 默认插槽提供标签内容，无额外上下文。                                                                      | `color` 接受 `success`、`warning` 等语义色或 CSS 颜色。                                                                                                                                                                                                                                                                                               |
| `FnButtonGroup`                | `v-model` 绑定选中的 `value`，`change` 收到新的选中值。                                                   | `options` 提供 `value`、`label` 等，`label` 为整组按钮提供可访问名称。                                                                                                                                                                                                                                                                                |
| `FnButton`、`FnDropdownButton` | `FnButton` 接收 `click` 回调，下拉按钮可监听 `select` 取得菜单键。                                        | 常用 `text`、`type`、`disabled`、`loading`、`items`。见[按钮配置](./actions.md)。                                                                                                                                                                                                                                                                     |
| `FnModal`、`FnDrawer`          | 独立控制浮层。CRUD 提交表单见[表单与弹窗](./forms.md)。                                                   | 浮层使用标题作为可访问名称。受控弹窗和纯确认操作见[独立弹窗与确认框](./modal.md)。                                                                                                                                                                                                                                                                    |

表单通过原生标签关联字段控件。在搜索区和表格单元格中，可通过组件配置传入控件已有的标签参数，例如在 `component.label` 中设置 `FnSwitch` 的名称。

## 可清除输入框

`FnInput` 设置 `clear` 后，会在非空、未禁用且非只读时显示清除按钮。普通文本和多行文本清空后更新为 `''`，`type="number"` 清空后更新为 `undefined`。

## 数字输入框

数字输入框默认使用 2px 的右内边距，让浏览器的步进按钮更靠近右侧。有清除按钮时会为它预留空间。

`FnInputNumber` 包装 `FnInput` 并固定数字输入类型。绑定值和更新事件只使用 `number | undefined`，输入清空时为 `undefined`。可以在 CRUD 字段中通过 `component.name` 使用，也可以独立绑定：

```vue
<script setup lang="tsx">
import { ref } from "vue";
import { FnInputNumber } from "@fast-crud/fast-crud-next";

const page = ref<number | undefined>(1);
</script>

<template>
  <FnInputNumber v-model="page" min="1" step="1" aria-label="页码" />
</template>
```

Admin 的 `/crud/component/text` 示例在数字输入字段中使用 `FnInputNumber`。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { FnInput } from "@fast-crud/fast-crud-next";

const keyword = ref("服务名称");
</script>

<template>
  <FnInput v-model="keyword" clear label="服务名称" placeholder="请输入服务名称" />
</template>
```

## 输入框前后缀和后置按钮

`prefix` 和 `suffix` 可显示货币符号、单位等文本。`afterButton` 可设置输入框末尾按钮，按钮点击时发出 `after-button-click` 事件并提供鼠标事件。按钮的 `disabled` 或 `loading` 为真时不可点击，输入框禁用时按钮也会禁用。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { FnInput } from "@fast-crud/fast-crud-next";

const amount = ref("100");
const keyword = ref("");

function search(): void {
  console.info(keyword.value);
}
</script>

<template>
  <FnInput v-model="amount" prefix="¥" suffix="RMB" label="金额" />
  <FnInput v-model="keyword" label="服务名称" placeholder="输入服务名称" :after-button="{ text: '搜索' }" @after-button-click="search" />
</template>
```

在 Admin 的 `/crud/component/text` 示例中，新增或编辑表单分别展示前后缀字段和带搜索按钮的字段。`type: 'text'` 已提供 `FnInput`，因此字段只需在 `form.component` 中配置 `prefix`、`suffix` 或 `afterButton`。`textarea` 类型也已提供多行 `FnInput`，不必重复配置组件名或 `multiline`。

## 在表单中组合组件

Admin 的 `/crud/component/*` 展示常见字段组件在 `FnCrud` 表单中的使用方式。文本、按钮、下拉、单选、复选、开关和表格选择分别对应独立页面。`FnTableSelect` 通过表单字段的 `component` 配置传入 `dict`、`crudOptions` 和 `dialog`，支持单选和 `multiple` 多选。

## Message 和 Notification

在 `FnConfigProvider` 的子组件中调用 `useFnUiServices()`。内置 `message` 从视口顶部居中滑入，适合简短的操作反馈。`notification` 从右上角滑入，卡片包含状态图标、标题和可选说明。点击卡片右上角可关闭该条通知，下方卡片会自动上移补位。系统开启减少动态效果时，卡片直接显示或移除。

卡片的圆角、背景和状态色随宿主主题更新。[消息与通知的样式](../themes/overview.md#消息与通知的样式)

两个服务都提供 `success`、`error`、`warning`（别名 `warn`）、`info`、`loading` 和 `open`。调用时传入字符串，或传入以下配置对象。

| 字段          | 类型                                                       | 说明                                                     |
| ------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| `message`     | `string`                                                   | 可显示为短消息正文或通知标题。                           |
| `content`     | `string`                                                   | 省略 `message` 时读取。                                  |
| `description` | `string`                                                   | 通知标题下方的可选说明。                                 |
| `duration`    | `number`                                                   | 显示时长，单位为毫秒。默认 `3000`，传入 `0` 时持续显示。 |
| `type`        | `'success' \| 'error' \| 'warning' \| 'info' \| 'loading'` | `open` 使用的状态，默认 `'info'`。                       |

调用 `message.destroy()` 或 `notification.destroy()` 可以清空各自的队列。主题适配器为 Fn 内置反馈组件同步主题变量。

```vue
<script setup lang="tsx">
import { FnButton, useFnUiServices } from "@fast-crud/fast-crud-next";

const { message, notification } = useFnUiServices();

function showMessage() {
  message.success("保存成功");
}

function showNotification() {
  notification.info?.({
    message: "有新的版本可用",
    description: "刷新页面即可使用新版本。",
    duration: 6000,
  });
}
</script>

<template>
  <FnButton text="显示消息" :click="showMessage" />
  <FnButton text="显示通知" :click="showNotification" />
</template>
```

在三套 Admin 的「消息与通知」页面可以试用四种状态，并一次显示三条通知来观察关闭动画。[Admin 示例](../demos/admin.md#从哪里看起)

## Tooltip 和 Popover

从包入口导入 `FnTooltip` 和 `FnPopover`。两者都支持 `content` 文本、`placement`（`top`、`bottom`、`left`、`right`）、`disabled` 和 `v-model:open`。靠近视口边缘时会自动调整位置。默认插槽提供 `attrs`，绑定到实际触发元素即可关联浮层和触发器。

- `FnTooltip` 默认在上方显示，采用黑底白字。悬停或键盘焦点进入时显示说明，`#content` 可提供自定义说明内容。配色可通过[主题变量](../themes/overview.md#tooltip-的配色)调整。
- `FnPopover` 默认在下方显示，`label` 为弹出面板提供可访问名称。点击触发器打开，按 Escape 或点击外部关闭。`#content` 提供 `close()`，用于在完成操作后关闭并将焦点移回触发器。

```vue
<FnTooltip content="动态总价 = 数量 × 单价">
  <template #default="{ attrs }">
    <button type="button" v-bind="attrs">计价公式</button>
  </template>
</FnTooltip>

<FnPopover label="计价设置">
  <template #default="{ attrs }">
    <button type="button" v-bind="attrs">计价设置</button>
  </template>
  <template #content="{ close }">
    <button type="button" @click="close()">完成</button>
  </template>
</FnPopover>
```

启动任一 [Admin](../demos/admin.md)，打开 `/crud/basis/compute`。操作栏的「计价公式」展示提示内容，「计价设置」可修改新增订单的默认计价层级。

## 开关

`FnSwitch` 支持鼠标点击和键盘的空格键、回车键。切换时滑块平滑移动，轨道颜色随之过渡。按下时滑块轻微缩小，松开后恢复。开启系统的「减少动态效果」后，开关即时切换。

```vue
<script setup lang="tsx">
import { markRaw, reactive } from "vue";
import { FnCrud, FnSwitch, type FnCrudState, useFnCrud } from "@fast-crud/fast-crud-next";

interface RowType {
  enabled: boolean;
}

const switchComponent = {
  name: markRaw(FnSwitch),
  label: "启用状态",
  checkedLabel: "开",
  uncheckedLabel: "关",
};
const state = reactive<FnCrudState<RowType>>({
  columns: {
    enabled: {
      key: "enabled",
      title: "启用状态",
      cell: { component: switchComponent },
      form: { value: false, component: switchComponent },
      search: { component: switchComponent },
    },
  },
  request: { pageRequest: async () => ({ records: [], total: 0 }) },
});

useFnCrud({ state });
</script>

<template>
  <FnCrud v-bind="state" />
</template>
```

在 CRUD 字段的 `cell.component`、`form.component` 和 `search.component` 中都可以配置这两个状态文案。字号比表格字号小 2px。宽度根据两个标签中较宽的一个自适应，单字标签保持紧凑；文案随滑块方向移动，未选中时显示在滑块右侧，选中时显示在滑块左侧。`label` 提供可访问名称。启动任一 Admin 并打开 `/crud/component/switch`，可在列表、搜索和新增或编辑表单中体验状态标签。[Admin 示例](../demos/admin.md)

## 复选框、单选框与按钮组

下面的片段假设已从包入口导入 `FnCheckbox`、`FnRadio` 和 `FnButtonGroup`，并在页面中声明相应的响应式值。

```vue
<FnCheckbox v-model="allVisible" :indeterminate="someVisible && !allVisible" label="显示全部列" />

<FnRadio v-model="alignment" name="alignment" value="left" label="左对齐" />
<FnRadio v-model="alignment" name="alignment" value="right" label="右对齐" />

<FnButtonGroup
  v-model="fixed"
  label="名称列固定位置"
  :options="[
    { value: 'left', label: '左侧' },
    { value: '', label: '取消固定' },
    { value: 'right', label: '右侧' },
  ]"
/>
```

`FnCheckbox` 通过 `indeterminate` 单独控制半选状态。勾选时对钩从方框中心弹出，并遵循系统的减少动态效果设置。`FnRadio` 同组使用相同的 `name`，每项设置不同的 `value`。按钮组选项使用 `label` 命名，纯图标选项可复用提示文案 `title`。列设置抽屉使用复选框和按钮组。[表格 API](./table.md#列设置如何生效)

需要监听普通按钮的原生点击事件时，可用 `<FnButtonBase text="保存" @click="save" />`。需要在 CRUD 操作区配置普通按钮或下拉菜单时，使用 `FnButtonProps`，见[按钮与操作区](./actions.md)。

## 使用自定义字段组件

字段的 `component.name` 可以是组件本身或已注册的组件名。把组件属性放在 `component` 对象内部。省略 `vModel` 时，FnCrud 传递 `modelValue` 并监听 `update:modelValue`。如果自定义组件使用 `value` 和 `update:value`，将 `vModel` 设为 `'value'`。

```ts
component: {
  name: MyInput,
  vModel: 'value',
  placeholder: '输入名称',
},
```

内置输入的例子见[快速开始](../guide/getting-started.md)。表单弹窗里使用按钮替换页脚，见[表单联动与插槽](../recipes/forms.md)。

在 [Admin 凭证示例](../demos/admin.md)中，环境筛选使用多选 `FnSelect`，编辑使用单选组。状态列用 `FnDictTag` 向 `FnTag` 的默认插槽传入字典标签。

`FnDictTag` 的 `autoColor` 默认关闭。启用后，每个值的哈希对调色板长度取模，从蓝、绿、青、蓝绿、靛蓝、粉、紫和橙色中选色，标签使用同色系浅底、细边框和彩色文字。相同值稳定选中同一色位，不同值可能共用颜色。选项可提供图标组件或 `FnIcon` 支持的图标字符串作为 `icon`，组件会在标签文字前通过 `FnIcon` 展示。优先级依次为选项的 `color`、组件的 `color`、自动染色。可显式设置 `color: 'default'` 使用中性标签，或设置 `color: 'error'` 标记错误状态。

直接使用组件时配置 `<FnDictTag :model-value="['测试', '生产']" auto-color />`。使用内置字典列类型时，在列配置中设置 `cell: { component: { autoColor: true } }`。Admin 的 `/crud/component/select` 页面在「多选下拉」列演示了自动染色和字典图标。

`FnSelect` 支持方向键浏览、Enter 选择、Esc 收起。多选时，输入为空可用 Backspace 移除最后一个可移除的标签。

传入 `openDialog` 回调可将字段的展开动作交给外部对话框，`dialogOpen` 用于同步对话框的展开状态。点击字段或按 Enter、空格会调用该回调，多选标签仍可移除。表格选择器使用这一方式复用多选输入区。

下拉选项之间留有间距，连续选中时每一项都有独立的高亮背景。下拉面板和选项的圆角跟随当前宿主主题。

多选标签和折叠后的 `+N` 计数使用随宿主主题变化的底色，便于在输入框内区分已选内容。

下拉面板默认挂载到最近的 `FnConfigProvider` 内，沿用该容器的主题和滚动条样式。独立使用时，面板挂载到 `body`。

多选标签默认允许换行。设置 `wrap: false` 可固定为单行，至少显示第一个标签，过长时省略文字，其余放不下的标签显示为 `+N`。悬停可查看折叠项，展开列表后仍可取消任意已选项。`minWidth` 设置控件最小宽度，数字按像素处理，也可传入 CSS 长度。凭证示例的环境筛选使用 `search: { component: { multiple: true, wrap: false, minWidth: 160 } }`。

## FnIcon 图标尺寸

`FnIcon` 的 `icon` 接受 Vue 图标组件或字符串，默认尺寸为 `1em`。字符串支持注册到 Vue 应用的组件名、Iconfont SVG symbol、Iconify 名称和 HTTP 图片地址。Vue 组件既可局部导入后用 `:icon="Trash2"` 传入，也可注册到应用后用 `icon="AppLogoIcon"` 按名称引用。

```vue
<script setup lang="ts">
import { FnIcon } from "@fast-crud/fast-crud-next";
import { Trash2 } from "@lucide/vue";
</script>

<template>
  <FnIcon :icon="Trash2" />
  <FnIcon icon="AppLogoIcon" />
  <FnIcon icon="svg:icon-download" />
  <FnIcon icon="mdi:home" />
  <FnIcon icon="https://example.com/icons/home.svg" size="1.25em" />
</template>
```

按名称引用 Vue 组件前先通过 `app.component("AppLogoIcon", AppLogoIcon)` 注册。Iconfont 使用 `svg:<symbol-id>`，页面需要先加载包含该 ID 的 SVG sprite。Iconify 格式为 `<图标集>:<图标名>`，例如 `mdi:home`，图标缺少本地数据时由 Iconify 按需加载。HTTP 和 HTTPS 字符串按图片地址渲染。数字尺寸按像素处理，也可传入 CSS 长度，例如 `:size="16"` 或 `size="1.25em"`。

按钮的 `icon` 配置支持相同的组件和字符串格式。库内常规操作图标使用 `1em`，随继承的字号缩放。反馈状态图标按字号放大，复选框标记按方框尺寸缩放。
