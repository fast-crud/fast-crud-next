# Agent 开发指南

## 沟通语言

- 任何情况下优先使用中文，包括思考、沟通、文档、界面文案和日志。技术名词、代码标识符、依赖名称和命令按需保留原文。

## 项目范围

- 本仓库是 Fast Crud Next 当前的开发工作区。除非任务明确要求，否则所有实现都留在本仓库。
- 项目是独立的 Vue 3 + TypeScript CRUD 组件开发与演示项目。
- `packages/fn-crud/src` 维护 FnCrud 核心、表单、表格、Provider、主题及本地 UI 基础组件。不要依赖 Fast Crud 或 `@certd/ui-client`。
- FnCrud 核心不引入 Ant Design Vue 等宿主 UI 框架。基础表格、表单、搜索、弹窗和工具栏应使用本地 Fn 组件或原生 HTML 控件。可选主题适配器必须保持独立，按需通过各自入口加载。
- `packages/fn-crud` 只维护可复用组件。演示应用入口、页面和示例数据放在 `packages/fn-admin` 对应的应用或共享包中。

## 设计原则

- 每类配置和运行时状态都应有明确的唯一所有者，并沿单一数据流传递。组合多个来源时明确优先级，在所属边界合成完整配置；不要再用 `formOptions` 这类嵌套载荷重复包装已经合并的配置。
- 配置处理分为两个连续阶段：先使用 `useMerge().merge` 深度合并各来源，再由拥有正确上下文的组件解析 `compute(...)` 等动态值。动态性优先放在叶子属性；只有对象结构本身随上下文变化时才整体计算。
- 组件按职责分工：状态由一个组件持有，回调由对应领域组件执行，组合组件负责映射配置与协调生命周期。不要让多个组件重复维护状态或重复解释同一份配置。
- API 的返回值和事件应准确表达生命周期与数据语义。需要等待子组件挂载才能构造有效 context 时，等待后返回该 context；按钮回调负责动作，不用 Promise 返回值替代已有的 context。

## 自定义组件主题

- 仓库内所有自定义组件都必须继承当前宿主 UI 主题，包括 Fn 基础组件、CRUD 组件、Admin 页面组件及挂载到其他 DOM 节点的浮层。主色、语义状态色、文字、背景、边框、圆角等视觉属性应使用宿主主题 token，随主题配置和明暗模式切换实时更新。
- FnCrud 组件优先复用现有 `--fn-*` 变量。需要新的主题值时，在独立主题适配器映射宿主 token，并为未接入适配器的应用提供 Fn 默认主题值。Admin 自定义组件可直接使用宿主提供的主题 token。组件样式中的主题相关值统一由这些 token 提供。
- FnCrud 普通矩形组件的圆角使用 `var(--fn-border-radius)`，或使用已映射到宿主组件 token 的专用 `--fn-*` 变量。组件样式中不得直接硬编码固定像素圆角。专用圆角 token 的默认值需定义在 `theme/tokens.css`，并由各宿主主题适配器映射到对应 token。圆形、胶囊形及全屏或拼接边缘等由形状决定的圆角可以固定。
- 消息、通知、弹窗、下拉菜单等浮层须确保渲染节点能取得当前主题。新增或修改组件样式时，验证涉及的宿主 UI 在亮色、暗色及自定义主题下的表现。
- FnCrud 浮层组件优先通过最近的 `FnConfigProvider` 提供的挂载容器 Teleport，以继承主题 token 和滚动条样式；没有 Provider 时回退到 `body`。`FnModal` 自行管理挂载，调用方不要仅为定位弹窗而额外包一层 Teleport。新增或调整浮层时，测试最近 Provider、无 Provider 和浮层组件处于其他 Teleport 内的行为。
- `packages/fn-crud/src` 的样式使用本地 Fn 组件类和主题变量，禁止使用 `.ant-*`、`.n-*`、`.el-*` 等第三方 UI 组件类选择器覆盖样式。

## 工具使用边界

- 处理仓库代码、配置和文档时，优先使用终端或文件读写工具。
- 不得为了查看或修改仓库文件而控制用户的桌面、编辑器或其他 GUI 应用。
- 如果当前会话没有可用的终端或文件读写工具，应直接告知用户无法访问仓库文件，并停止相关修改操作。
- 除非用户明确要求使用桌面工具，否则不得调用桌面控制、编辑器操作或浏览器自动化工具来替代文件读写。

## 实现约定

- `packages/fn-crud/src` 按组件职责区分 `components` 与 `crud`：与 CRUD 业务无关、可作为页面通用基础元素复用的组件放入 `components`；服务 FnCrud 配置、列表操作或 CRUD 数据流程的组件放入 `crud`。
- 同一类组件及其配套文件应聚合到同一功能目录，例如按钮组件、按钮基础组件、按钮组、下拉按钮及相关 composable / 测试统一放在 `components/button`；表格、搜索、CRUD 表单、操作栏和工具栏等按 CRUD 领域放在 `crud` 下对应目录。
- 新增或迁移组件时优先按职责和复用边界分类，不按文件类型拆目录；组件实现、样式、测试、类型辅助文件和专属 composable 应尽量就近归档。调整内部目录后同步更新所有引用及包入口导出。
- Vue 单文件组件使用 Vue 3 Composition API 和 `<script setup lang="tsx">`；公开配置、事件和组合式函数保留明确的 TypeScript 类型。
- 所有使用 `<script setup>` 的 Vue 组件都必须通过 `defineOptions({ name: "XxxXxxx" })` 显式声明组件名。组件名使用至少两个单词组成的大驼峰（PascalCase）命名，例如 `UserProfile`。
- 配置示例优先保留静态对象结构；动态值优先使用叶子节点属性上的 `ref`、`computed` 或 `compute(...)`，不要仅为动态单个属性包装整块 `form`、`cell` 或 `component`。只有对象结构本身确实随上下文变化时才整体使用 `compute(...)`。
- 单个查询字段的专属配置直接写在 `columns[key].search` 中，例如在 `columns.product.search.component` 中设置查询组件及其 `placeholder`。避免在 `search.columns[key]` 中另写同一字段的配置。
- 所有返回 VNode 的 render 方法使用 TSX/JSX 语法编写，不使用 `h()` 拼接 render 树。
- 开发交互和输入控件时优先复用现有 Fn 组件；有适用的 Fn 组件时不要直接使用原生 HTML 控件或重复实现样式。没有适用组件时才使用原生 HTML 控件，并遵循宿主主题 token。
- 读取或写入对象嵌套路径时优先使用 `lodash-es/get` 和 `lodash-es/set`，不要手写 `split('.')` 配合循环或 `reduce` 遍历路径；普通记录键、配置键和数组索引访问不属于路径操作，不需要强行替换。
- 组件库已有图标使用 `@lucide/vue`。
- FnCrud 和 Admin 的常规操作图标统一使用 `1em × 1em`，随所在控件的字号缩放。优先复用 `FnIcon` 的默认尺寸，直接使用 Lucide 图标时设置 `width="1em"` 和 `height="1em"`。消息和通知的状态图标可使用相对字号放大，复选框的对钩和半选横线按方框尺寸等比缩放。
- 对宽度、间距等内容或容器自适应布局，优先使用 CSS 内在尺寸（max-content、fit-content、field-sizing: content 等）实现。除非 CSS 无法表达目标行为，否则不得在脚本中测量内容或计算后写入样式尺寸。
- 所有 Vue 组件样式统一使用 `<style lang="less">`，并用 Less 大括号嵌套结构编写；默认不使用 `scoped`。选择器应尽量嵌套在组件名对应的根 class 下，避免无根 class 的全局规则；Teleport/Portal、Transition 状态等根节点外渲染的内容，可使用有明确组件前缀的独立根 class。确需使用 `scoped` 时应说明原因；可复用组件需要保留日间和夜间主题表现。
- 开发或修改 Fn 基础组件时，检查可见交互状态的切换与显隐，并为适合动画的状态提供轻量、明确属性的过渡效果；同时遵循 `prefers-reduced-motion`，避免 `transition: all`。数据刷新等需要即时反馈的状态不强行添加动画。
- CRUD state 使用单一数据源。通过 `reactive<FnCrudState>()` 创建 state，调用 `useFnCrud({ state })` 初始化，并将同一份 state 通过 `v-bind` 传给 FnCrud。可按需传入 `crudRef`。
- `useFnCrud` 将合并后的配置写入并返回同一份响应式 state。FnCrud 在内部为各内置子组件分别计算 props，再通过 `v-bind` 传给对应子组件。除控制显隐所需的 `v-if` 等条件外，子组件配置应集中在对应的 `xxxProps` 中。
- 配置合并是 FnCrud 的核心逻辑，不限于表单：涉及配置对象合并时优先使用 `useMerge().merge` 做深度合并，避免浅展开丢失嵌套配置；它会保留数组覆盖、Ref 和叶子 `compute(...)` 等动态值语义。`useFnCrud` 按默认值、全局 `commonOptions`、局部 state 的优先级合并配置；FnCrud 的各 `xxxProps` 再组合所属配置与内置回调、运行时状态和插槽，并将完整 props 集中传给对应子组件。新增或调整配置时应明确来源优先级及回调保留规则，避免调用方拆开向组件传递多份配置。
- 表单配置是上述合并逻辑的一个具体场景：打开新增/编辑表单时，以公共 `form` 为基础合并对应的 `addForm` / `editForm`，模式配置覆盖公共配置，得到单份表单选项后通过一个 options 对象传给 FnFormDialog；默认请求处理直接作为 `onSubmit`，允许用户配置覆盖；动态值由 FnFormDialog 使用当前 form context 解析。
- Actionbar 和 Toolbar 各由对应的内置组件负责渲染与内部行为：使用 FnActionbar 承载 actionbar 配置，Toolbar 内部处理按钮和列设置。不要在 FnCrud 中自行遍历 Toolbar 按钮或渲染列设置，也不要为 Actionbar、Toolbar 转发或渲染没有用途的默认 slot。
- 项目尚未正式发布，公开配置和行为变更无需保留旧字段或内部兼容兜底；应直接迁移仓库内调用方、示例和测试到最清晰的新接口。用户可观察或修改的运行时状态应归入对应的 `crudState` 领域配置，并由 `useFnCrud({ state })` 安装写回回调，避免组件内部维护重复数据源。
- 表格选择状态的唯一数据源为 `crudState.rowSelect.selectedRowKeys`；`useFnCrud({ state })` 初始化空数组并安装 `onChange` 写回，FnCrud 不另存一份选择 keys。
- 使用 `installFnCrud({ commonOptions: () => options })` 注册全局默认项；不要为每个列表复制一份可变用户 state。
- 可被用户或内部组件修改的配置通常由 `crudState` 持有，并由 `useFnCrud({ state })` 安装写回回调；组件通过语义明确的更新事件或回调表达修改，不要求强行使用 `v-model`。
- 列设置偏好（显隐、固定、顺序和用户调整后的宽度）是独立于开发者 `columns[key].cell` 的用户数据源，由 `FnCrud` 内部 `ref` 持有并持久化。表格列由开发者配置与用户偏好合并，用户偏好优先；不要通过 `useFnCrud` 改写开发者列配置，也不要在未调整宽度时保存宽度覆盖。
- `pageSize` 和 `density` 的用户偏好同样由 `FnCrud` 内部状态持有，通过 computed 与开发者配置合并。用户修改时触发 `pagination` / `table` 的 `update` 回调并保存偏好；`useFnCrud` 的自动写回应保留并调用使用者传入的回调。
- 更新事件应贴合数据结构。列设置事件由 `FnCrud` 内部处理；列宽通过 `FnTable` 的 `column-resize({ key, width })` 事件更新内部用户偏好。其他用户可修改配置仍按其领域的单一数据源处理，避免把事件逐层转发到 FnCrud 再中转写入。
- 行为变更应添加聚焦测试；测试文件放在被测实现附近。
- 开发新功能后，必须在 `docs/` 对应模块补充该功能的集成方式、配置项和使用示例；README 只保留入口和简要说明。
- 每个组件支持的默认插槽和具名插槽都必须有可运行的 CRUD 示例；示例要像 Fast Crud 插槽示例一样标出每个插入位置，并演示该插槽可用的上下文。新增或调整插槽时同步更新示例页和对应文档。
- 组件库和 Admin 的组件示例默认放在 FnCrud 字段中，通过 `columns[key].cell`、`columns[key].form`、`columns[key].search` 等实际入口展示组件支持的用法；避免在 FnCrud 外添加独立演示控件，只有字段配置无法表达时才使用独立展示。
- CRUD 字段示例能通过 `component.name`、组件属性和 `component.vModel` 表达时，优先使用 `component` 配置。需要自定义渲染结构时再使用 `render`。

## 文档同步

- 改动公开配置、类型、默认值、事件、插槽、用户可观察行为或文档引用的 Admin 路由时，在同一次交付更新 `docs/zh` 的 API、用法与可运行示例。以公开入口、源码、测试和实际调用为准。
- 运行 `pnpm docs:check` 定位受影响章节和检查 Markdown 链接。新增或移动页面时同步侧栏、Agent 索引和 `docs/doc-impact.json`；删除或重命名 API 时搜索旧用法。
- 验证 `pnpm docs:build` 和受影响的类型检查或聚焦测试。PR 或交付总结列出文档更新，无需更新时说明依据。详见 `docs/zh/development/documentation.md`。

## Admin CRUD 页面约定

- Ant Design Vue、Element Plus、Naive UI admin 的 CRUD 页面按 fast-crud admin 的分类放在 `src/views/crud/<category>/<page>/`，分类优先使用 `basis`、`dict`、`feature`、`form`、`component` 等领域目录。
- CRUD 页面目录包含 `index.vue` 和 `mock.ts`。页面配置、`RowType` 和页面专用请求写在 `index.vue` 的同一个 `<script setup lang="tsx">` 中。示例数据和模拟路由放在同目录的 `mock.ts`。
- Admin 示例从共享包的 `src/service/crud-api.ts` 引入 `createCrudApi<RowType>(name)`，用于发起分页、增删改和批量删除请求。模拟数据与路由注册使用 `src/mock` 中的工具。
- 页面在 `mock.ts` 定义初始数据，默认导出 `mockUtil.buildMock({ name, idGenerator: 0, list })` 的处理器，`name` 与页面请求使用的名称一致且在各示例之间唯一。需要保留完整数据列表时，设置 `seedSize: list.length` 和 `copyTimes: 1`。需要文本包含匹配时，用 `fuzzyFields` 指定字段。
- 宿主通过 `@fast-crud/fn-admin-shared/mock` 加载统一注册入口，由其收集 `views/crud/**/mock.ts`。分页和增删改等通用处理器由 `mockUtil.buildMock` 提供，页面只追加专属接口，并通过 `createCrudApi` 返回的 `custom` 发起对应请求。
- CRUD 路由应与分类目录对应，例如 `src/views/crud/basis/basic/index.vue` 使用 `/crud/basis/basic`。更改路径时同步更新侧栏、页面标题、文档，并为已有地址保留重定向。
- 非 CRUD 页面不强行套用上述文件结构。

## 常用命令

- `npm run dev`：启动 Vite 开发服务器。
- `npm test`：运行 Vitest 测试。
- `npm run build`：执行 Vite 生产打包。
- `npm run typecheck`：运行 Vue 和 TypeScript 类型检查。
- `npm run preview`：本地预览生产打包结果。

## Admin 实时开发

- 用户日常会同时启动三套 admin 页面，修改代码后，用户会通过 Vite HMR 实时查看效果：AntDV `http://localhost:5173`、Element `http://localhost:5174`、Naive `http://localhost:5175`。
- 行为逻辑改动仍按需运行相关测试或类型检查。不要通过关闭检查或弱化组件类型约束来掩盖错误。
- 路由或页面导入路径修复无需执行 `vite build`；优先通过文件存在性、编辑器诊断或开发服务器 HMR 做轻量验证，只有任务明确要求时才运行生产构建。
- 如果当前会话没有提供可用的终端或文件编辑工具，立刻停止当前任务，通知用户。
