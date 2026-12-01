import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { describe, expect, it, vi } from "vitest";
import FnComponentRender from "../render/fn-component-render.ts";
import FnFormItem from "./fn-form-item.vue";

async function renderItem(props: { help?: string; error?: string; label?: string }): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(FnFormItem, props, { default: () => h("textarea") }) }));
}

describe("FnFormItem 提示区域", () => {
  it("在渲染器写回新值后校验当前字段", async () => {
    let value = "";
    const validate = vi.fn(() => {
      expect(value).toBe("新值");
    });
    const control = defineComponent({
      emits: ["update:modelValue"],
      setup(_, { emit }) {
        emit("update:modelValue", "新值");
        return () => h("input");
      },
    });
    const app = createSSRApp({
      render: () =>
        h(
          FnFormItem,
          { validate },
          {
            default: () =>
              h(FnComponentRender, {
                name: control,
                "onUpdate:modelValue": (next: string) => {
                  value = next;
                },
              }),
          },
        ),
    });

    await renderToString(app);
    expect(validate).toHaveBeenCalledTimes(1);
  });

  it("始终保留提示节点，helper 常驻且 error 优先显示", async () => {
    const withHelper = await renderItem({ help: "辅助说明" });
    const withError = await renderItem({ help: "辅助说明", error: "校验失败" });
    const empty = await renderItem({});

    expect(withHelper).toContain("fn-form-item-help");
    expect(withHelper).toContain("fn-form-item-message");
    expect(withHelper).toContain("fn-form-item-message--visible");
    expect(withHelper).toContain("辅助说明");
    expect(withError).toContain("fn-form-item-error-message");
    expect(withError).toContain("fn-form-item-message");
    expect(withError).toContain('role="alert"');
    expect(withError).toContain("校验失败");
    expect(withError).not.toContain("辅助说明");
    expect(empty).toContain('class="fn-form-item-message"');
    expect(empty).not.toContain("fn-form-item-message--visible");
  });

  it("控件插槽与提示信息分行渲染", async () => {
    const html = await renderItem({ label: "备注", help: "辅助说明" });

    expect(html).toContain('<div class="fn-form-item-field">');
    expect(html).toContain("<textarea></textarea>");
    expect(html).toContain("fn-form-item-help");
    expect(html).toContain("fn-form-item-message");
    expect(html.indexOf("</textarea>")).toBeLessThan(html.indexOf("辅助说明"));
  });
});
