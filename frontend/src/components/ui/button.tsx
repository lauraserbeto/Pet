import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-[family-name:var(--font-display)]",
  {
    variants: {
      variant: {
        default: "bg-[var(--color-primary-500)] text-[var(--color-primary-950)] hover:bg-[var(--color-primary-400)] shadow-sm",
        secondary: "bg-[var(--color-secondary-500)] text-white hover:bg-[var(--color-secondary-600)] shadow-sm",
        destructive: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        // Ação de apoio: mesma família da principal, sem disputar com ela.
        soft: "border border-[var(--color-primary-200)] bg-[var(--color-primary-50)] text-[var(--color-primary-800)] hover:bg-[var(--color-primary-100)]",
        outline: "border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 hover:text-slate-900",
        ghost: "hover:bg-slate-100 hover:text-slate-900",
        link: "text-[var(--color-primary-700)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
