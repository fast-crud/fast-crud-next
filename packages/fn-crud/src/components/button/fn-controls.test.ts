import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { parse, compileScript } from "@vue/compiler-sfc";
import ts from "typescript";
import { expect, it, vi } from "vitest";

function loadComponent(name: string, dependencies: Record<string, unknown> = {}) {
  const filename = fileURLToPath(new URL(`${name === "fn-checkbox" || name === "fn-radio" ? "../selection" : "."}/${name}.vue`, import.meta.url));
  const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
  const script = compileScript(descriptor, { id: `${name}-test`, fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, "utf8") } });
  const compiled = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const require = createRequire(import.meta.url);
  const module = { exports: {} as any };
  const loadDependency = (id: string) => {
    if (id === "vue") return { ...require(id), useAttrs: () => ({}) };
    return id in dependencies ? dependencies[id] : require(id);
  };
  new Function("require", "module", "exports", compiled.outputText)(loadDependency, module, module.exports);
  return module.exports.default;
}

const FnCheckbox = loadComponent("fn-checkbox");
const FnRadio = loadComponent("fn-radio");
const FnButtonGroup = loadComponent("fn-button-group", { "../icon/fn-icon.vue": {} });

it("FnCheckbox 把受控布尔值变化通过 update 和 change 发出", () => {
  const emit = vi.fn();
  const setup = FnCheckbox.setup({ modelValue: false, disabled: false, indeterminate: true }, { emit, expose: () => {} });
  const event = { target: { checked: true } } as unknown as Event;

  setup.change(event);

  expect(emit).toHaveBeenNthCalledWith(1, "update:modelValue", true);
  expect(emit).toHaveBeenNthCalledWith(2, "change", true, event);
});

it("FnCheckbox 将对钩居中定位并仅在勾选时弹出", async () => {
  const filename = fileURLToPath(new URL("../selection/fn-checkbox.vue", import.meta.url));
  const { descriptor } = parse(readFileSync(filename, "utf8"), { filename });
  const { css } = await createRequire(import.meta.url)("less").render(descriptor.styles[0].content);

  expect(css).toMatch(/\.fn-checkbox-box \{\s*position: relative;/);
  expect(css).toMatch(/\.fn-checkbox-icon \{\s*position: absolute;\s*inset: 0;\s*margin: auto;\s*width: 68\.75%;\s*height: 68\.75%;/);
  expect(css).toMatch(/\.fn-checkbox-icon--check \{\s*opacity: 0;\s*scale: 0;/);
  expect(css).toMatch(/\.fn-checkbox:checked \+ \.fn-checkbox-icon--check \{\s*opacity: 1;\s*scale: 1;\s*transition: scale/);
  expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*transition: none/);
});

it("FnRadio 仅在选中时发出选项值", () => {
  const emit = vi.fn();
  const setup = FnRadio.setup({ modelValue: "left", value: "right", disabled: false }, { emit, expose: () => {} });

  setup.change({ target: { checked: false } } as unknown as Event);
  expect(emit).not.toHaveBeenCalled();
  setup.change({ target: { checked: true } } as unknown as Event);

  expect(emit).toHaveBeenNthCalledWith(1, "update:modelValue", "right");
  expect(emit).toHaveBeenNthCalledWith(2, "change", "right", expect.anything());
});

it("FnButtonGroup 阻止禁用选项更新并提交有效选项", () => {
  const emit = vi.fn();
  const options = [{ value: "left" }, { value: "right", disabled: true }];
  const setup = FnButtonGroup.setup({ modelValue: "left", options, label: "固定位置", disabled: false }, { emit, expose: () => {} });

  setup.select("right");
  expect(emit).not.toHaveBeenCalled();
  setup.select("left");

  expect(emit).toHaveBeenNthCalledWith(1, "update:modelValue", "left");
  expect(emit).toHaveBeenNthCalledWith(2, "change", "left");
});
