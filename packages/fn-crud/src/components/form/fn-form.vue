<template>
  <form class="fn-form" v-bind="formProps" :style="formStyle" @submit.prevent="save">
    <div class="fn-form-grid" :style="{ gap: `${gutter}px` }">
      <template v-for="column in formColumns" :key="column.key">
        <div v-if="column.show !== false" class="fn-form-column" :style="{ gridColumn: `span ${column.span ?? 12}` }">
          <FnFormItem :label="column.title" :error="errors[column.key]" :help="column.helper"
            :html-for="column.controlId" v-bind="column.itemProps">
            <slot :name="column.key" :column="column" :form="formState" :value="formState[column.key]">
              <FnComponentRender v-if="column.component" :name="column.component.name!" v-bind="column.component"
                :id="column.controlId" v-model:model-value="formState[column.key]" scope="form"
                :field-key="column.key" />
              <FnInput v-else :id="column.controlId" v-model="formState[column.key]"
                @update:model-value="validateField(column.key)" @blur="validateField(column.key)" />
            </slot>
          </FnFormItem>
        </div>
      </template>

    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, provide, reactive, useId, useSlots } from "vue";
import FnComponentRender from "../render/fn-component-render.ts";
import FnInput from "../input/fn-input.vue";
import FnFormItem from "./fn-form-item.vue";
import { fnFormContextKey } from "./context.ts";
import { validateFnFormField } from "./validation.ts";
import { useCompute } from "../../crud/use/use-compute";
import type { FnFormColumn } from "../../types/index.ts";
import type { FnFormContext, FnFormProps } from "./types";

type ResolvedFormColumn = Omit<FnFormColumn, "title" | "show"> & { title?: string; show?: boolean; controlId: string };
const { resolveComputedValue } = useCompute();

const props = withDefaults(
  defineProps<
    FnFormProps & {
      gutter?: number;
      onSave?: (form: Record<string, any>) => any;
    }
  >(),
  {
    initialForm: () => ({}),
    columns: () => ({}),
    gutter: 8,
    formProps: () => ({}),
    mode: "add",
    onSave: undefined,
  }
);
const emit = defineEmits<{
  save: [value: Record<string, any>];
}>();

const errors = reactive<Record<string, string>>({});
const formRef = {
  validate,
  clearValidate,
};
const mode = computed(() => props.mode || "add");
const initialValues = {
  ...Object.fromEntries(Object.entries(props.columns).map(([key, column]) => [key, column.value])),
  ...props.initialForm,
};
const formState = reactive({ ...initialValues });
const formId = useId();
const slots = useSlots();
const formColumns = computed<ResolvedFormColumn[]>(() =>
  Object.entries(props.columns)
    .map(([key, column]) => {
      const resolved = resolveComputedValue(column, { type: "form", form: formState, mode: mode.value });
      const controlId = resolved.itemProps?.htmlFor ?? resolved.component?.id ?? (slots[key] ? key : `${formId}-${key}`);
      return { ...resolved, key, controlId } as ResolvedFormColumn;
    })
    .sort((left, right) => (left.order ?? 0) - (right.order ?? 0))
);
const formStyle = computed(() => ({ ...((props.formProps.style as Record<string, string>) || {}), "--fn-form-label-width": (props.labelCol?.style?.width as string) || "100px" }));

provide(fnFormContextKey, { validateField });

async function validateField(key: string): Promise<void> {
  const error = await validateFnFormField(key, props.columns[key], formState[key]);
  if (!error) {
    delete errors[key];
    return;
  }
  errors[key] = error;
}

function getForm(): Record<string, any> {
  return formState;
}
function getContext(): FnFormContext {
  return {
    type: "form",
    form: formState,
    mode: mode.value,
    columns: props.columns,
    formRef,
    reset: async () => {
      await reset();
    },
    validate: async () => {
      await validate();
      return true;
    },
  };
}

async function reset(): Promise<Record<string, any>> {
  Object.keys(formState).forEach(key => delete formState[key]);
  Object.assign(formState, initialValues);
  clearValidate();
  await props.onReset?.(getContext());
  return getForm();
}

async function validate(): Promise<boolean> {
  const keys = formColumns.value.filter(column => column.show !== false).map(column => column.key);
  await Promise.all(keys.map(validateField));
  if (Object.keys(errors).length) {
    throw { errorFields: Object.entries(errors).map(([name, errors]) => ({ name, errors })) };
  }
  return true;
}

function clearValidate(): void {
  Object.keys(errors).forEach(key => delete errors[key]);
}

async function save(): Promise<any> {
  await validate();
  const form = getForm();
  emit("save", form);
  if (props.onSubmit) {
    await props.onSubmit(getContext());
  }
  return form;
}

defineExpose({ save, reset, getForm, validate, formRef, getContext });
</script>

<style lang="less">
.fn-form {
  --fn-select-width: 100%;

  .fn-form-grid {
    display: grid;
    grid-template-columns: repeat(24, minmax(0, 1fr));
  }

  .fn-form-column {
    min-width: 0;
  }

  @media (max-width: 720px) {
    .fn-form-grid {
      display: block;
    }
  }
}
</style>
