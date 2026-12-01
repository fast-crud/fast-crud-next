import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it } from "vitest";
import { Check } from "@lucide/vue";
import FnDictTag from "./fn-dict-tag.vue";
import type { FnOptionValue } from "../selection/types";

it("自动染色按值选色，与标签文案和选项顺序无关", async () => {
  const render = (modelValue: FnOptionValue, options: Array<{ value: FnOptionValue; label: string }> = []) =>
    renderToString(createSSRApp(() => <FnDictTag autoColor modelValue={modelValue} options={options} />));
  const readColor = (html: string) => html.match(/--fn-tag-text:([^;]+)/)?.[1];
  const first = readColor(await render("a"));
  expect(first).toContain("var(--fn-color-");
  expect(readColor(await render("b"))).not.toBe(first);
  expect(
    readColor(
      await render("a", [
        { value: "b", label: "乙" },
        { value: "a", label: "甲" },
      ]),
    ),
  ).toBe(first);
  expect(readColor(await render(0))).toContain("var(--fn-color-");
  expect(readColor(await render(false))).toContain("var(--fn-color-");
});

it("显式颜色优先于自动染色", async () => {
  const html = await renderToString(
    createSSRApp(() => (
      <FnDictTag
        autoColor
        modelValue={["a", "b", "c"]}
        color="primary"
        options={[
          { value: "a", label: "甲", color: "warning" },
          { value: "b", label: "乙", color: "default" },
        ]}
      />
    )),
  );
  expect(html).toContain("--fn-tag-text:var(--fn-color-warning");
  expect(html).toContain("<span>乙</span>");
  expect(html).toContain("--fn-tag-text:var(--fn-color-info");
});

it("自动调色板提供八种色位并避开错误色和警告色", async () => {
  const html = await renderToString(createSSRApp(() => <FnDictTag autoColor modelValue={[..."abcdefgh"]} />));
  const colors = [...html.matchAll(/--fn-tag-text:[^;]*?var\(--fn-color-([\w-]+)/g)].map((match) => match[1]);
  expect(new Set(colors).size).toBe(8);
  expect(html).not.toMatch(/--fn-color-(error|warning)/);
});

it("默认按选项标签和颜色渲染 FnTag，保留未知值", async () => {
  const app = createSSRApp({
    render: () => <FnDictTag modelValue={[0, "other"]} options={[{ value: 0, label: "停用", color: "warning" }]} />,
  });
  const html = await renderToString(app);
  expect(html).toContain('class="fn-tag"');
  expect(html).toContain("--fn-color-warning");
  expect(html).toContain(">停用<");
  expect(html).toContain(">other<");
  expect(html).toContain("fn-dict-tag-list");
});

it("文本模式使用指定分隔符并正确处理布尔值", async () => {
  const app = createSSRApp({
    render: () => <FnDictTag modelValue={[false, true]} type="text" separator=" / " />,
  });
  expect(await renderToString(app)).toContain(">false / true<");
});

it("字典选项带图标时通过 FnIcon 展示在标签文字前", async () => {
  const html = await renderToString(createSSRApp(() => <FnDictTag modelValue="ready" options={[{ value: "ready", label: "就绪", icon: Check }]} />));
  expect(html).toContain('class="fn-icon"');
  expect(html).toContain("<svg");
  expect(html).toContain("就绪");
  expect(html.indexOf('class="fn-icon"')).toBeLessThan(html.indexOf("就绪"));
});
