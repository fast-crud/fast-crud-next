import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { compileScript, parse } from "@vue/compiler-sfc";
import ts from "typescript";
import { createRenderer, createSSRApp, nextTick, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, expect, it, vi } from "vitest";
import FnCopyable from "./fn-copyable.vue";
import { fnCrudContext, fnUiServicesKey } from "../provider/context";

const source = readFileSync(new URL("./fn-copyable.vue", import.meta.url), "utf8");
const { descriptor } = parse(source);
const script = compileScript(descriptor, { id: "fn-copyable-test", inlineTemplate: true });
const { outputText } = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const require = createRequire(import.meta.url);
const runtime = { exports: {} as { default: Component } };
new Function("require", "module", "exports", outputText)(
  (id: string) => {
    if (id === "../button/fn-button-base.vue") return { __esModule: true, default: "button" };
    if (id === "../provider/context") return { fnCrudContext, fnUiServicesKey };
    if (id === "@lucide/vue") return { Copy: {} };
    return require(id);
  },
  runtime,
  runtime.exports,
);

interface TestNode {
  tag: string;
  text?: string;
  props: Record<string, unknown>;
  children: TestNode[];
}

function node(tag: string): TestNode {
  return { tag, props: {}, children: [] };
}

const renderer = createRenderer<TestNode, TestNode>({
  createElement: node,
  createText: () => node("#text"),
  createComment: () => node("#comment"),
  setText: () => undefined,
  setElementText: (element, text) => {
    element.text = text;
  },
  patchProp: (element, key, _, value) => {
    element.props[key] = value;
  },
  insert: (child, parent) => {
    parent.children.push(child);
  },
  remove: () => undefined,
  parentNode: () => null,
  nextSibling: () => null,
});

function mount(props: { text: string | number; label?: string }) {
  const root = node("root");
  const onCopy = vi.fn();
  const onError = vi.fn();
  const app = renderer.createApp(runtime.exports.default, { ...props, onCopy, onError });
  const message = { success: vi.fn(), error: vi.fn() };
  app.provide(fnUiServicesKey, { message, notification: message });
  app.mount(root);
  const [button] = root.children[0].children;
  return {
    onCopy,
    onError,
    message,
    click: () => (button.props.onClick as (event: MouseEvent) => void)({ stopPropagation() {} } as MouseEvent),
    unmount: () => app.unmount(),
  };
}

afterEach(() => vi.unstubAllGlobals());

it("显示自定义文案，点击时复制原始值，包括数字 0", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const props = { text: 0, label: "复制编号" };
  expect(await renderToString(createSSRApp(FnCopyable, props))).toContain("复制编号");
  const view = mount(props);
  view.click();
  await Promise.resolve();
  await nextTick();
  expect(writeText).toHaveBeenCalledWith("0");
  expect(view.onCopy).toHaveBeenCalledWith("0");
  expect(view.message.success).toHaveBeenCalledWith({ content: "已复制" });
  expect(view.message.error).not.toHaveBeenCalled();
  view.unmount();
});

it.each(["rejected", "unavailable"])("剪贴板写入失败时提供反馈（%s）", async (mode) => {
  const error = new Error("clipboard denied");
  vi.stubGlobal("navigator", mode === "rejected" ? { clipboard: { writeText: vi.fn().mockRejectedValue(error) } } : {});
  const view = mount({ text: "订单编号" });
  view.click();
  await Promise.resolve();
  await nextTick();
  expect(view.onError).toHaveBeenCalledWith(expect.any(Error));
  expect(view.onCopy).not.toHaveBeenCalled();
  expect(view.message.error).toHaveBeenCalledWith({ content: "复制失败" });
  expect(view.message.success).not.toHaveBeenCalled();
  view.unmount();
});
