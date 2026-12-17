import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Label } from "./label";

/** Asterisco dos campos obrigatórios. Para o leitor de tela, o campo leva `aria-required`. */
export function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-0.5 text-red-600">
      *
    </span>
  );
}

/** Explica o asterisco; usar uma vez por formulário. */
export function RequiredNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-sm text-slate-600", className)}>
      Campos com <span className="text-red-600">*</span> são obrigatórios.
    </p>
  );
}

/**
 * Rótulo, campo, dica e erro no padrão do sistema. O erro substitui a dica e
 * fica em `${id}-erro`; passe `aria-describedby={fieldDescription(...)}` ao campo.
 */
export function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="leading-snug">
        {label}
        {required && <RequiredMark />}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-erro`} className="text-sm text-red-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-dica`} className="text-sm text-slate-600">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Atributos de acessibilidade e cor de erro comuns a Input, Select e Textarea. */
export function fieldState(id: string, error?: string, hint?: string, required = true) {
  return {
    "aria-required": required,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-erro` : hint ? `${id}-dica` : undefined,
    className: error ? "border-red-500" : "",
  };
}
