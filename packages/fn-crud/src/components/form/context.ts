import type { InjectionKey } from "vue";

export const fnFormItemValidateKey: InjectionKey<() => void | Promise<void>> = Symbol("fnFormItemValidate");
