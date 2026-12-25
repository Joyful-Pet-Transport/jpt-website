"use client";

import { ChangeEvent, FC } from "react";
import BodyText from "@/components/elements/text/BodyText";
import { cn } from "@/lib/utils";
import {
  BaseInputClass,
  baseInputValidationClass,
  baseInputDisabledClass,
} from "../InputClass";
import { formatDigits } from "@/features/intake-form/lib/formatDigits";

export type DigitsInputBaseProps = {
  label: string;
  value: string; // digits only, like "985112345678901"
  onChange: (digits: string) => void;
  maxDigits?: number;
  groupSize?: number;
  placeholder?: string;
  validation?: string;
  required?: boolean;
  disabled?: boolean;
  onBlur?: () => void;
};

const DigitsInputBase: FC<DigitsInputBaseProps> = ({
  label,
  value,
  onChange,
  maxDigits = 15,
  groupSize = 3,
  placeholder,
  validation,
  required,
  disabled = false,
  onBlur,
}) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, maxDigits);
    onChange(digits);
  };

  const inputClass = cn(
    BaseInputClass,
    validation
      ? baseInputValidationClass.invalid
      : baseInputValidationClass.valid,
    disabled && baseInputDisabledClass,
    "h-14 text-base lg:text-lg",
  );

  return (
    <div className="flex flex-col gap-1 w-full max-w-110">
      <BodyText weight="semibold">
        {label} {required && <span className="text-red-500">*</span>}
      </BodyText>

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatDigits(value, groupSize)}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={!!validation}
        className={inputClass}
        onBlur={onBlur}
      />

      {validation && (
        <BodyText size="small" textColor="text-red-500">
          {validation}
        </BodyText>
      )}
    </div>
  );
};

export default DigitsInputBase;
