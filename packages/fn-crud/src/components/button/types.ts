import type { FnRefable } from "../../types/index";
import type { FnIconProps } from "../icon/types";

export interface FnButtonItem<Context = void> {
  key: string;
  label: string;
  show?: boolean;
  disabled?: boolean;
  danger?: boolean;
  icon?: FnIconProps["icon"];
  click?: (context: Context) => void;
}

export interface FnButtonBaseProps {
  text?: FnRefable<string>;
  type?: string;
  icon?: FnIconProps["icon"];
  shape?: "default" | "circle" | "round";
  tooltip?: string | { title: string };
  primaryColor?: string;
  loading?: boolean;
  disabled?: boolean;
  danger?: boolean;
}

export interface FnButtonProps<Context = void> extends FnButtonBaseProps {
  show?: boolean;
  order?: number;
  buttonType?: "button" | "dropdown";
  click?: (context: Context) => void;
  items?: FnButtonItem<Context>[];
}

export interface FnDropdownButtonProps<Context = void> extends FnButtonBaseProps {
  items: FnButtonItem<Context>[];
}
