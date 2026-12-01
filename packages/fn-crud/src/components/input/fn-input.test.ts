/// <reference types="node" />

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { parse, compileScript } from "@vue/compiler-sfc";
import ts from "typescript";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it, vi } from "vitest";
import FnInput from "./fn-input.vue";

function loadInputScript(attrs: Record<string, unknown> = {}) {
  const filename = fileURLToPath(new URL("./fn-input.vue", import.meta.url));
  const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
  const script = compileScript(descriptor, { id: "fn-input-test", fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, "utf8") } });
  const compiled = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const require = createRequire(import.meta.url);
  const module = { exports: {} as any };
  const dependencies = {
    vue: { ...require("vue"), useAttrs: () => attrs },
    "@lucide/vue": { X: {} },
  };
  new Function("require", "module", "exports", compiled.outputText)(
    (id: string) => (id in dependencies ? dependencies[id as keyof typeof dependencies] : require(id)),
    module,
    module.exports,
  );
  return module.exports.default;
}

it("只在 clear 启用且控件有值时显示清除按钮", async () => {
  const render = (props: Record<string, unknown>) => renderToString(createSSRApp(() => h(FnInput, props)));

  const selected = await render({ clear: true, modelValue: "keyword", style: { width: "180px" } });
  expect(selected).toContain('aria-label="清除文本"');
  expect(selected).toMatch(/<div class="fn-input-wrapper" style="width:180px;">/);
  expect(selected).not.toContain('aria-label="undefined"');
  expect(await render({ modelValue: "keyword", "aria-label": "关键字搜索" })).toContain('aria-label="关键字搜索"');
  expect(await render({ clear: true, modelValue: "keyword", style: "width:180px" })).toMatch(/<div class="fn-input-wrapper" style="width:180px;?">/);
  for (const props of [
    { modelValue: "keyword" },
    { clear: true, modelValue: "" },
    { clear: true, modelValue: "keyword", disabled: true },
    { clear: true, modelValue: "keyword", readonly: true },
  ]) {
    expect(await render(props)).not.toContain('aria-label="清除文本"');
  }
});

it("清除按钮使用 Transition 包裹显隐", () => {
  const source = readFileSync(new URL("./fn-input.vue", import.meta.url), "utf8");

  expect(source).toContain('<Transition name="fn-input-clear">');
});

it("渲染前缀、后缀和后置按钮", async () => {
  const html = await renderToString(
    createSSRApp(() =>
      h(FnInput, {
        modelValue: "100",
        prefix: "¥",
        suffix: "RMB",
        afterButton: { text: "搜索" },
      }),
    ),
  );

  expect(html).toContain('class="fn-input-wrapper fn-input-wrapper--grouped"');
  expect(html).toContain('<span class="fn-input-prefix">¥</span>');
  expect(html).toContain('<span class="fn-input-suffix">RMB</span>');
  expect(html).toContain('class="fn-input-after-button" aria-label="搜索"');
  expect(html).toContain("<span>搜索</span></button>");
  expect(html).toContain('value="100"');
});

it("只在后置按钮可用时发出点击事件", () => {
  const emit = vi.fn();
  const event = { type: "click" } as MouseEvent;
  const setup = loadInputScript().setup;
  const context = setup(
    {
      modelValue: "keyword",
      disabled: false,
      type: "text",
      multiline: false,
      afterButton: { text: "搜索" },
    },
    { emit, expose: () => {} },
  );

  context.handleAfterButtonClick(event);
  expect(emit).toHaveBeenCalledWith("after-button-click", event);

  const disabledEmit = vi.fn();
  loadInputScript()
    .setup(
      {
        modelValue: "keyword",
        disabled: true,
        type: "text",
        multiline: false,
        afterButton: { text: "搜索" },
      },
      { emit: disabledEmit, expose: () => {} },
    )
    .handleAfterButtonClick(event);
  expect(disabledEmit).not.toHaveBeenCalled();

  const loadingEmit = vi.fn();
  loadInputScript()
    .setup(
      {
        modelValue: "keyword",
        disabled: false,
        type: "text",
        multiline: false,
        afterButton: { text: "搜索", loading: true },
      },
      { emit: loadingEmit, expose: () => {} },
    )
    .handleAfterButtonClick(event);
  expect(loadingEmit).not.toHaveBeenCalled();
});

it("清除文本时沿用对应输入类型的空值并将焦点交还输入框", () => {
  const emit = vi.fn();
  const setup = loadInputScript().setup;
  const textInput = { focus: vi.fn() };
  const textContext = setup({ modelValue: "keyword", clear: true, disabled: false, type: "text", multiline: false }, { emit, expose: () => {} });
  textContext.inputElement.value = textInput;
  textContext.clearValue();

  expect(emit).toHaveBeenLastCalledWith("update:modelValue", "");
  expect(textInput.focus).toHaveBeenCalledOnce();

  setup({ modelValue: 0, clear: true, disabled: false, type: "number", multiline: false }, { emit, expose: () => {} }).clearValue();
  expect(emit).toHaveBeenLastCalledWith("update:modelValue", undefined);

  const readOnlyEmit = vi.fn();
  loadInputScript({ readonly: true })
    .setup({ modelValue: "keyword", clear: true, disabled: false, type: "text", multiline: false }, { emit: readOnlyEmit, expose: () => {} })
    .clearValue();
  expect(readOnlyEmit).not.toHaveBeenCalled();
});
