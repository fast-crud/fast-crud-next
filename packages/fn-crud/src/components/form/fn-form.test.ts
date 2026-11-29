import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it, vi } from "vitest";
import FnForm from "./fn-form.vue";

it("更新一个字段时只运行该字段的校验规则", async () => {
  const validateName = vi.fn((_rule: unknown, _value: unknown) => true);
  const validateNote = vi.fn(() => true);
  const control = defineComponent({
    emits: ["update:modelValue"],
    setup(_, { emit }) {
      emit("update:modelValue", "新名称");
      return () => h("input");
    },
  });

  await renderToString(
    createSSRApp(FnForm, {
      columns: {
        name: { component: { name: control }, rules: [{ validator: validateName }] },
        note: { rules: [{ validator: validateNote }] },
      },
      initialForm: { name: "旧名称", note: "备注" },
    }),
  );

  expect(validateName).toHaveBeenCalledTimes(1);
  expect(validateName.mock.calls[0]?.[1]).toBe("新名称");
  expect(validateNote).not.toHaveBeenCalled();
});

it("在未指定组件名称时使用 FnInput 并传递组件配置", async () => {
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(FnForm, {
          columns: { note: { component: { multiline: true, placeholder: "填写备注" } } },
          initialForm: { note: "示例" },
        }),
    }),
  );

  expect(html).toContain("<textarea");
  expect(html).toContain('placeholder="填写备注"');
  expect(html).toContain(">示例</textarea>");
});
