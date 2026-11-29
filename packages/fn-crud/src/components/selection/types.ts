import type { FnIconProps } from "../icon/types";

export type FnOptionValue = string | number | boolean;

export interface FnSelectOption {
  value: FnOptionValue;
  label: string;
  show?: boolean;
  disabled?: boolean;
  icon?: FnIconProps["icon"];
}
