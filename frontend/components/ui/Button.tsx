import React from "react";

export type ButtonVariant = "primary" | "secondary" | "glass" | "ghost";
export type ButtonSize = "sm" | "base" | "md" | "lg" | "lgIcon";

interface BaseProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly className?: string;
  readonly children: React.ReactNode;
}

interface AnchorButtonProps extends BaseProps {
  readonly href: string;
  readonly target?: string;
  readonly rel?: string;
  readonly onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  readonly "aria-label"?: string;
}

interface NativeButtonProps extends BaseProps {
  readonly href?: undefined;
  readonly type?: "button" | "submit" | "reset";
  readonly disabled?: boolean;
  readonly onClick?: React.MouseEventHandler<HTMLButtonElement>;
  readonly "aria-label"?: string;
}

export type ButtonProps = AnchorButtonProps | NativeButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: [
    "text-inverse border border-ink-700 relative overflow-hidden",
    "bg-ink-700 bg-gradient-to-t from-ink-800 to-ink-700 bg-no-repeat bg-bottom bg-[length:100%_100%]",
    "shadow-[0_1px_1px_-0.5px_rgba(25,20,15,0.08),0_3px_3px_-1.5px_rgba(25,20,15,0.08),0_6px_6px_-3px_rgba(25,20,15,0.06)]",
    "hover:text-white hover:bg-[length:100%_50%]",
    "hover:shadow-[0_2px_4px_-1px_rgba(25,20,15,0.14),0_8px_16px_-4px_rgba(25,20,15,0.14)]",
    "active:shadow-none active:scale-[0.985]",
  ].join(" "),
  secondary: [
    "text-primary bg-clickable border border-transparent",
    "shadow-border-strong",
    "hover:bg-hovered hover:shadow-border-vstrong",
    "active:shadow-none active:scale-[0.985]",
  ].join(" "),
  glass: [
    "text-inverse bg-white/10 backdrop-blur-md",
    "shadow-[0_0_0_1px_rgba(255,255,255,0.22),0_1px_1px_rgba(255,255,255,0.08)_inset,0_2px_6px_rgba(0,0,0,0.14)]",
    "hover:bg-white/16 hover:text-white",
    "hover:shadow-[0_0_0_1px_rgba(255,255,255,0.3),0_1px_1px_rgba(255,255,255,0.1)_inset,0_2px_10px_rgba(0,0,0,0.18)]",
    "active:bg-white/20 active:scale-[0.985]",
  ].join(" "),
  ghost: [
    "text-secondary hover:text-primary hover:bg-hovered-strong",
    "active:text-primary active:bg-activated-strong active:scale-[0.985]",
  ].join(" "),
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-[1.75rem] rounded-md px-2.5 py-1 text-xs font-semibold gap-1.5",
  base: "h-[2rem] rounded-lg px-3 py-1.5 text-xs font-bold gap-1.5",
  md: "h-[2.2rem] rounded-lg px-4 py-2 text-sm font-bold gap-2",
  lg: "h-[2.55rem] rounded-xl px-5 py-2.5 text-[15px] font-bold gap-2",
  lgIcon: "h-[2.55rem] w-[2.55rem] rounded-xl p-0",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center shrink-0 whitespace-nowrap cursor-pointer select-none transition-all duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-700/30 disabled:pointer-events-none disabled:opacity-60";

export function Button(props: ButtonProps) {
  const variant = props.variant ?? "primary";
  const size = props.size ?? "base";

  const combinedClassName = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    props.className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  if ("href" in props && typeof props.href === "string") {
    return (
      <a
        href={props.href}
        target={props.target}
        rel={props.rel}
        onClick={props.onClick}
        aria-label={props["aria-label"]}
        className={combinedClassName}
      >
        {props.children}
      </a>
    );
  }

  const buttonProps = props as NativeButtonProps;
  return (
    <button
      type={buttonProps.type ?? "button"}
      disabled={buttonProps.disabled}
      onClick={buttonProps.onClick}
      aria-label={buttonProps["aria-label"]}
      className={combinedClassName}
    >
      {buttonProps.children}
    </button>
  );
}
