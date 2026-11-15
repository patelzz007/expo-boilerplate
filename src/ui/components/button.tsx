// A pressable action. Data-agnostic and controlled: the caller says what it
// does (`label`), what happens (`onPress`) and whether it is busy or
// disabled. Variants, sizes and states come from CVA over design tokens only.
//
// The mobile visual spec (owner, 2026-11-15): 48 pt tall, 20 pt side padding,
// 10 pt corners (`rounded-button`), a 15 pt semibold label (`text-button`), an
// 18 pt glyph 8 pt from it. Solid buttons darken while pressed
// (`primary-pressed`) instead of fading; a disabled solid button takes the
// `disabled` fill. Secondary buttons are the soft surface, not a second solid.

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import {
  ActivityIndicator,
  type GestureResponderEvent,
  type NativeSyntheticEvent,
  Pressable,
  type TargetedEvent,
  Text,
  type ViewInstance,
} from "react-native";

import { cn } from "../lib/cn";
import { isInactiveState, resolveControlState } from "../lib/control-state";
import { Icon, type LucideIcon } from "./icon";

export const buttonVariants = cva("flex-row items-center justify-center gap-2", {
  variants: {
    variant: {
      /** The one solid action: slate in light, white in dark (`primary`), one step deeper while pressed. */
      primary: "bg-primary active:bg-primary-pressed",
      /** A second action beside the solid one: the soft surface (owner, 2026-11-15), the selected fill while pressed. */
      secondary: "bg-secondary active:bg-surface-selected",
      // The lesser action beside a solid one, or a quiet utility: Cancel, Load more, Retry.
      outline: "border border-input bg-transparent active:bg-surface-selected",
      // Destructive buttons stay solid red (owner, 2026-11-15).
      destructive: "bg-destructive active:opacity-80",
      ghost: "bg-transparent active:bg-surface-selected",
    },
    /** `md`: a form's or a screen's action. `sm`: a compact pill beside other content; its touch area still reaches 44 pt. */
    size: {
      md: "min-h-12 rounded-button px-5 py-3",
      sm: "min-h-9 rounded-full px-3.5 py-1.5",
    },
    state: {
      default: "",
      loading: "opacity-60",
      disabled: "opacity-60",
      error: "border border-destructive",
    },
  },
  compoundVariants: [
    // A disabled solid button takes the spec's `disabled` fill rather than a faded colour.
    { variant: ["primary", "destructive"], state: "disabled", className: "bg-disabled opacity-100" },
  ],
  defaultVariants: { variant: "primary", size: "md", state: "default" },
});

/** Button labels are the one place Bricolage Grotesque appears (`font-button`, ADR 079). */
export const buttonLabelVariants = cva("shrink font-button", {
  variants: {
    variant: {
      primary: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      outline: "text-foreground",
      destructive: "text-status-foreground",
      ghost: "text-link",
    },
    size: { md: "text-button", sm: "text-body" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

/** The spinner's and icon's colour per variant (Uniwind `accent-*` → the native `color` prop). */
const CONTENT_COLOR: Readonly<Record<ButtonVariant, string>> = {
  primary: "accent-primary-foreground",
  secondary: "accent-secondary-foreground",
  outline: "accent-foreground",
  destructive: "accent-status-foreground",
  ghost: "accent-primary",
};

type ButtonVariantProps = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariantProps["variant"]>;
export type ButtonSize = NonNullable<ButtonVariantProps["size"]>;

/** Extra touch area of a compact button: 36 pt tall plus 4 pt each side is the 44 pt minimum (rules/04). */
const SMALL_HIT_SLOP = 4;

export interface ButtonProps {
  readonly label: string;
  readonly onPress: (event: GestureResponderEvent) => void;
  readonly onFocus?: (event: NativeSyntheticEvent<TargetedEvent>) => void;
  readonly onBlur?: (event: NativeSyntheticEvent<TargetedEvent>) => void;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  /** A glyph before the label; decorative — the label names the action. */
  readonly icon?: LucideIcon;
  /** A request is in flight: shows a spinner and blocks presses. */
  readonly loading?: boolean;
  readonly disabled?: boolean;
  /** The caller's validation outcome for the action (rare: a submit whose form is invalid). */
  readonly invalid?: boolean;
  /** What happens on press, for screen readers when the label alone is not enough. */
  readonly accessibilityHint?: string;
  /** Overrides the accessible name (defaults to `label`). */
  readonly accessibilityLabel?: string;
  /** Extra classes for the container, merged last (layout: `flex-1`, `self-start`). */
  readonly className?: string;
  readonly testID?: string;
}

export const Button = React.memo(
  React.forwardRef<ViewInstance, ButtonProps>(function Button(
    {
      label,
      onPress,
      onFocus,
      onBlur,
      variant = "primary",
      size = "md",
      icon,
      loading = false,
      disabled = false,
      invalid = false,
      accessibilityHint,
      accessibilityLabel,
      className,
      testID,
    },
    ref
  ): React.JSX.Element {
    const state = resolveControlState({ disabled, loading, invalid });
    const isInactive = isInactiveState(state);
    const accessibilityState = React.useMemo(() => ({ disabled: isInactive, busy: loading }), [isInactive, loading]);
    const contentColor = CONTENT_COLOR[variant];
    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={accessibilityState}
        disabled={isInactive}
        onPress={onPress}
        onFocus={onFocus}
        onBlur={onBlur}
        testID={testID}
        hitSlop={size === "sm" ? SMALL_HIT_SLOP : undefined}
        className={cn(buttonVariants({ variant, size, state }), className)}>
        {loading ? <ActivityIndicator size="small" colorClassName={contentColor} /> : null}
        {icon === undefined || loading ? null : <Icon icon={icon} size="sm" colorClassName={contentColor} />}
        {/* One line, always: a button is never taller than its row (the caller gives it the width it needs). */}
        <Text numberOfLines={1} className={buttonLabelVariants({ variant, size })}>
          {label}
        </Text>
      </Pressable>
    );
  })
);
