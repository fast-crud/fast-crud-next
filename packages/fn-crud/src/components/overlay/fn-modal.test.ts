import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { parse, compileScript } from "@vue/compiler-sfc";
import ts from "typescript";
import { describe, it, expect, vi } from "vitest";
import { createSSRApp, reactive } from "vue";
import { renderToString } from "vue/server-renderer";
import { useMerge } from "../use/use-merge";

const filename = fileURLToPath(new URL("./fn-modal.vue", import.meta.url));

it("从弹窗标题关联对话框，并为图标操作提供名称", async () => {
  const { default: FnModal } = await import("./fn-modal.vue");
  const html = await renderToString(createSSRApp(FnModal, { open: true, title: "编辑订单" }));
  const titleId = html.match(/role="dialog"[^>]*aria-labelledby="([^"]+)"/)?.[1];

  expect(titleId).toBeTruthy();
  expect(html.replace(/<!--.*?-->/g, "")).toContain(`id="${titleId}" class="fn-modal-title">编辑订单`);
  expect(html).toContain('aria-label="关闭"');
  expect(html).toContain('aria-label="最大化"');
});
const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
const script = compileScript(descriptor, { id: "fn-modal-test", fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, "utf8") } });
const compiled = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const require = createRequire(import.meta.url);
const module = { exports: {} as any };
const loadDependency = (name: string) => {
  if (name === "vue") return { ...require(name), useAttrs: () => ({}) };
  if (name === "@lucide/vue" || name === "../button/fn-button.vue" || name === "../render/fn-render.ts") {
    return {};
  }
  if (name === "../use/use-merge") return { useMerge };
  if (name === "../provider/context") return { fnCrudFontSizeKey: "crud-font-size" };
  return require(name);
};
new Function("require", "module", "exports", compiled.outputText)(loadDependency, module, module.exports);

async function resolveFooter(props: Record<string, any>) {
  let footer: unknown;
  const component = {
    ...module.exports.default,
    render(this: any) {
      footer = this.$props.footer;
      return null;
    },
  };
  const { createRenderer, h } = require("vue");
  const renderer = createRenderer({
    createElement: () => ({}),
    createText: () => ({}),
    createComment: () => ({}),
    insert: () => {},
    remove: () => {},
    setText: () => {},
    setElementText: () => {},
    parentNode: () => null,
    nextSibling: () => null,
    patchProp: () => {},
  });
  const app = renderer.createApp({ render: () => h(component, props) });
  app.mount({});
  app.unmount();
  return footer;
}

describe("FnModal footer 默认值", () => {
  it("按钮配置覆盖默认按钮，保留未配置的取消和重置", () => {
    const props = { buttons: { confirm: { text: "保存", danger: true } }, confirmLoading: true };
    const setup = module.exports.default.setup(props, { expose: () => {}, emit: () => {} });
    expect(setup.buttonProps.value.reset.text).toBe("重置");
    expect(setup.buttonProps.value.cancel.text).toBe("取消");
    expect(setup.buttonProps.value.confirm).toMatchObject({ text: "保存", danger: true, type: "primary", loading: true });
  });
  it("未配置 footer 时不能被 Vue Boolean prop 自动转成 false", async () => {
    expect(await resolveFooter({})).toBeUndefined();
    expect(await resolveFooter({ footer: undefined })).toBeUndefined();
  });
  it("显式 false/null 仍然隐藏 footer", async () => {
    expect(await resolveFooter({ footer: false })).toBe(false);
    expect(await resolveFooter({ footer: null })).toBeNull();
  });
});

describe("FnModal 插槽渲染", () => {
  it("合并 props.slots 与真实插槽，并为 footer 插槽提供动态上下文", () => {
    expect(descriptor.template?.content).toContain(':get-context="getSlotContext"');
    expect(script.content).toContain("? useSlots() : {}");
    expect(script.content).toContain("function getSlotContext()");
  });

  it("为所有配置型 slots 提供 modal 上下文 getter", () => {
    expect(descriptor.template?.content).toContain(':get-context="getSlotContext"');
    expect(script.content).toContain("function getSlotContext()");
    expect(script.content).not.toContain("getContext");
    for (const slotName of ["headerActionLeft", "headerActionRight", "bodyLeft", "bodyRight"]) {
      expect(descriptor.template?.content).toContain(`slots?.${slotName}`);
    }
  });

  it("将 headerRight 放在标题右侧，并移除 actionLeft/actionRight 插槽", () => {
    const template = descriptor.template?.content ?? "";
    const titleGroup = template.match(/class="fn-modal-title-group"[\s\S]*?<\/div>\s*<\/div>/)?.[0] ?? "";

    expect(titleGroup).toContain("slots?.headerRight");
    expect(template).not.toContain("slots?.actionLeft");
    expect(template).not.toContain("slots?.actionRight");
  });
});

describe("FnModal 状态归属", () => {
  it("open 只由外部 prop 控制，内部操作只发出更新事件", () => {
    const props = reactive({ open: true });
    const emit = vi.fn();
    let exposed: any;
    const setup = module.exports.default.setup(props, { expose: (value: unknown) => (exposed = value), emit });

    setup.close();

    expect(emit).toHaveBeenCalledWith("update:open", false);
    expect(exposed.open).toEqual(expect.any(Function));
    expect(exposed.fullscreen.value).toBe(false);
    props.open = false;
  });

  it("fullscreen 是内部状态，不接收外部 prop 或发出 v-model 事件", () => {
    const emit = vi.fn();
    let exposed: any;
    const setup = module.exports.default.setup({ fullscreen: true }, { expose: (value: unknown) => (exposed = value), emit });

    expect(exposed.fullscreen.value).toBe(false);
    setup.toggleMaximized();

    expect(exposed.fullscreen.value).toBe(true);
    expect(emit).not.toHaveBeenCalledWith("update:fullscreen", true);
  });
});

describe("FnModal 过渡", () => {
  it("使用 Vue 离场过渡，并在离场完成后通知 closed", () => {
    expect(descriptor.template?.content).toContain('<Transition name="fn-modal" appear @after-leave="emit(\'closed\')">');
    expect(descriptor.styles[0]?.content).toContain(".fn-modal-enter-from");
    expect(descriptor.styles[0]?.content).toContain("transition: background-color 180ms ease");
    expect(descriptor.styles[0]?.content).toContain("background-color: transparent");
    expect(descriptor.styles[0]?.content).toContain("scale: 0.96");
    expect(script.content).not.toContain('emit("closed");');
  });
});

describe("FnModal 拖拽边界", () => {
  it.each([
    [-1000, -1000, "translate(-380px, -120px)"],
    [1000, 1000, "translate(580px, 450px)"],
    [20, 30, "translate(20px, 30px)"],
  ])("左右最多移出 70%，上下不越界 (%s, %s)", (x, y, expected) => {
    const listeners = new Map<string, Function>();
    vi.stubGlobal("document", {
      documentElement: { clientWidth: 800, clientHeight: 600 },
      addEventListener: (name: string, callback: Function) => listeners.set(name, callback),
      removeEventListener: (name: string) => listeners.delete(name),
    });
    try {
      const setup = module.exports.default.setup({ draggable: true }, { expose: () => {}, emit: () => {} });
      const modal = { style: { transform: "" } };
      setup.modalElementRef.value = modal;
      setup.headerRef.value = {
        addEventListener: () => {},
        getBoundingClientRect: () => ({ left: 100, right: 500, width: 400, top: 120, bottom: 150 }),
      };
      setup.bindDrag();
      setup.onMouseDown({ clientX: 0, clientY: 0, target: { closest: () => null } });
      listeners.get("mousemove")!({ clientX: x, clientY: y });
      expect(modal.style.transform).toBe(expected);
      listeners.get("mouseup")!();
      expect(listeners.size).toBe(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
