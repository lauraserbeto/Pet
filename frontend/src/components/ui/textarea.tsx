import * as React from "react";
import { cn } from "../../lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <div className="space-y-1 w-full">
         {label && <label className="text-sm font-medium text-slate-700 font-[family-name:var(--font-display)]">{label}</label>}
        <textarea
            className={cn(
            "flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 outline-none transition-[border-color,box-shadow] duration-150 focus:border-[var(--color-primary-400)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary-500)_20%,transparent)] disabled:cursor-not-allowed disabled:opacity-50",
            className
            )}
            ref={ref}
            {...props}
        />
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
