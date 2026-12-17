import * as React from "react";
import { Input, type InputProps } from "./input";
import { maskMoney } from "../../lib/utils/masks";

type MoneyInputProps = Omit<InputProps, "value" | "onChange" | "type" | "inputMode"> & {
  /** Texto já com máscara, como "R$ 129,90". */
  value: string;
  onValueChange: (value: string) => void;
};

/** Campo de preço padrão do sistema: a pessoa digita só os números. */
const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onValueChange, placeholder = "R$ 0,00", ...props }, ref) => (
    <Input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onValueChange(maskMoney(event.target.value))}
      {...props}
    />
  )
);
MoneyInput.displayName = "MoneyInput";

export { MoneyInput };
