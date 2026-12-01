import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { parse, compileScript } from "@vue/compiler-sfc";
import ts from "typescript";
import { expect, it, vi } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import FnInput from "./fn-input.vue";
import FnInputNumber from "./fn-input-number.vue";

function loadInputNumberScript() {
  const filename = fileURLToPath(new URL("./fn-input-number.vue", import.meta.url));
  const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
  const script = compileScript(descriptor, { id: "fn-input-number-test", fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, "utf8") } });
  const compiled = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const require = createRequire(import.meta.url);
  const module = { exports: {} as any };
  new Function("require", "module", "exports", compiled.outputText)(
    (id: string) => (id === "./fn-input.vue" ? { default: FnInput } : require(id)),
    module,
    module.exports,
  );
  return module.exports.default;
}

it("使用 FnInput 主题样式并固定数字输入类型", async () => {
  const html = await renderToString(createSSRApp(FnInputNumber, { modelValue: 25, type: "text", "aria-label": "页码" }));

  expect(html).toContain('class="fn-input-wrapper"');
  expect(html).toMatch(/<input(?=[^>]*class="fn-input")(?=[^>]*type="number")(?=[^>]*aria-label="页码")(?=[^>]*value="25")[^>]*>/);
  expect(html).not.toContain('type="text"');
});

it("v-model 只发出数字或 undefined", () => {
  const emit = vi.fn();
  const setup = loadInputNumberScript().setup({ modelValue: 5 }, { emit, expose: () => {} });

  setup.updateModelValue(12);
  setup.updateModelValue(undefined);
  setup.updateModelValue("12");

  expect(emit.mock.calls).toEqual([
    ["update:modelValue", 12],
    ["update:modelValue", undefined],
    ["update:modelValue", undefined],
  ]);
});
