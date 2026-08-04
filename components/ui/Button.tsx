"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { LoadingSpinner } from "./LoadingSpinner";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  isLoading?: boolean;
  fullWidth?: boolean;
}

const variantStyles = {
  primary:
    "bg-primary text-white hover:bg-primary-hover focus:ring-primary-ring disabled:bg-text-muted",
  secondary:
    "bg-border-light text-text hover:bg-border focus:ring-border disabled:bg-border-light disabled:text-text-muted",
  ghost:
    "bg-transparent text-primary hover:bg-primary-light focus:ring-primary-ring",
  destructive:
    "bg-error text-white hover:bg-red-700 focus:ring-error disabled:bg-text-muted",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      isLoading = false,
      fullWidth = false,
      disabled,
      children,
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`
          inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5
          text-sm font-medium transition-colors focus:outline-none focus:ring-2
          focus:ring-offset-2 disabled:cursor-not-allowed
          ${variantStyles[variant]}
          ${fullWidth ? "w-full" : ""}
          ${className}
        `}
        {...props}
      >
        {isLoading && <LoadingSpinner size="sm" />}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
