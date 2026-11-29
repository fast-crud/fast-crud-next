import { defineComponent, h, inject, resolveComponent, toRaw, type Component } from "vue";
import { fnFormItemValidateKey } from "../form/context.ts";

export default defineComponent({
  name: "FnComponentRender",
  inheritAttrs: false,
  props: {
    name: { type: [String, Object, Function] as unknown as () => string | Component, required: true },
    vModel: { type: String, default: "modelValue" },
    modelValue: { type: null as unknown as () => any },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const validate = inject(fnFormItemValidateKey, undefined);
    return () => {
      const component = typeof props.name === "string" ? resolveComponent(props.name) : toRaw(props.name);
      const modelProp = props.vModel || "modelValue";
      const componentAttrs = { ...attrs } as Record<string, any>;
      componentAttrs[modelProp] = props.modelValue;
      componentAttrs[`onUpdate:${modelProp}`] = (value: any) => {
        emit("update:modelValue", value);
        void validate?.();
      };
      if (slots.default) componentAttrs.default = slots.default;
      return h(component, componentAttrs);
    };
  },
});
