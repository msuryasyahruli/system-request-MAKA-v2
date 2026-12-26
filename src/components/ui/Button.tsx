import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "icon";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leadingIcon,
  trailingIcon,
  children,
  disabled,
  className = "",
  ...props
}: Props) {
  return (
    <button
      type="button"
      {...props}
      className={`sph-btn sph-btn-${variant} ui-${size} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading ? <span role="status">…</span> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}
