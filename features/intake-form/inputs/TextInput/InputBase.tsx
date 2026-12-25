import { FC, ChangeEvent } from "react";
import { cn } from "@/features/intake-form/lib/utils";
import {
  BaseInputClass,
  baseInputValidationClass,
  baseInputDisabledClass,
} from "../InputClass";
import { Textarea } from "@/components/ui/textarea";
import BodyText from "@/components/elements/text/BodyText";

export type KeyboardType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "tel"
  | "url"
  | "paragraph";

export type InputBaseProps = {
  label: string;
  whiteLabel?: boolean;
  placeholder?: string;
  value?: string;
  validation?: string;
  keyboardType?: KeyboardType;
  disabled?: boolean;
  required?: boolean;
  widthFull?: boolean;
  hint?: string;
  rows?: number;
  onChange?: (value: string) => void;
  onBlur?: () => void;
};

const InputBase: FC<InputBaseProps> = ({
  label,
  whiteLabel = false,
  placeholder = "",
  value = "", // renamed from initialValue
  validation,
  keyboardType = "text",
  disabled = false,
  required,
  widthFull,
  hint,
  rows = 8,
  onChange,
  onBlur,
}) => {
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    onChange?.(e.target.value);
  };

  const inputClassName = cn(
    BaseInputClass,
    validation
      ? baseInputValidationClass.invalid
      : baseInputValidationClass.valid,
    disabled && baseInputDisabledClass,
    "text-lg placeholder:text-neutral-600",
  );

  return (
    <div className={`flex flex-col gap-1 w-full ${!widthFull && "max-w-110"}`}>
      <BodyText weight="semibold" white={whiteLabel}>
        {label}
        {required && <span className="text-red-500">*</span>}
      </BodyText>
      <BodyText size="small" textColor="text-gray-600">
        {hint}
      </BodyText>

      {keyboardType === "paragraph" ? (
        <Textarea
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className={cn(inputClassName, "text-base lg:text-lg")}
          rows={rows}
          onBlur={onBlur}
          aria-invalid={!!validation}
        />
      ) : (
        <input
          type={keyboardType}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          onBlur={onBlur}
          aria-invalid={!!validation}
          className={cn(inputClassName, "text-base lg:text-lg")}
        />
      )}

      {validation && (
        <BodyText size="small" textColor="text-red-500">
          {validation}*
        </BodyText>
      )}
    </div>
  );
};

export default InputBase;
