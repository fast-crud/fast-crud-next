import { computed } from "vue";
import { useCompute } from "../../crud/use/use-compute";
import type { FnFormColumn } from "../../types/index";
import FnInput from "../input/fn-input.vue";
import type { FnComponentProps } from "../render/types";
import { useMerge } from "../use/use-merge";
import type { FnFormContext } from "./types";

type ResolvedFormColumn = Omit<FnFormColumn, "key" | "title" | "show" | "component"> & {
  key: string;
  title?: string;
  show?: boolean;
  controlId: string;
  component: FnComponentProps & { name: NonNullable<FnComponentProps["name"]> };
};

export function useFormColumns(
  getColumns: () => Record<string, FnFormColumn>,
  getContext: () => FnFormContext,
  getControlId: (key: string) => string,
  validateField: (key: string) => Promise<void>,
) {
  const { resolveComputedValue } = useCompute();
  const { merge } = useMerge();

  return computed<ResolvedFormColumn[]>(() => {
    const context = getContext();
    return Object.entries(getColumns())
      .map(([key, column]) => {
        const resolved = resolveComputedValue(column, context);
        const component = resolved.component?.name ? resolved.component : merge({ onBlur: () => validateField(key) }, resolved.component, { name: FnInput });
        const controlId = resolved.itemProps?.htmlFor ?? component.id ?? getControlId(key);
        return { ...resolved, key, component, controlId } as ResolvedFormColumn;
      })
      .sort((left, right) => (left.order ?? 0) - (right.order ?? 0));
  });
}
