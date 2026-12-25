"use client";

import { FC } from "react";
import BodyText from "@/components/elements/text/BodyText";
import SearchableSelect from "@/features/intake-form/inputs/SelectInput/components/SearchableSelect";
import {
  BaseInputClass,
  baseInputValidationClass,
  baseInputDisabledClass,
} from "../InputClass";
import {
  dialCodeOptions,
  getDialCode,
} from "@/features/intake-form/lib/dialCodes";
import { PhoneIcon } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type PhoneInputBaseProps = {
  label: string;
  countryCode: string; // "PH"
  number: string; // "9171234567"
  onCountryChange: (code: string) => void;
  onNumberChange: (number: string) => void;
  placeholder?: string;
  validation?: string;
  required?: boolean;
  disabled?: boolean;
  onBlur?: () => void;
};

const PhoneInputBase: FC<PhoneInputBaseProps> = ({
  label,
  countryCode,
  number,
  onCountryChange,
  onNumberChange,
  placeholder = "9171234567",
  validation,
  required,
  disabled = false,
  onBlur,
}) => {
  const baseClass = cn(
    BaseInputClass,
    validation
      ? baseInputValidationClass.invalid
      : baseInputValidationClass.valid,
    disabled && baseInputDisabledClass,
  );

  const icon =
    countryCode && getDialCode(countryCode) ? (
      <Image
        src={`/flags/${countryCode}.svg`}
        alt=""
        width={24}
        height={16}
        unoptimized
        className="mr-2 h-4 w-6 rounded-[2px] object-cover ring-1 ring-black/10"
      />
    ) : (
      <PhoneIcon className="mr-2 size-5 text-gray-500" />
    );

  return (
    <div className="flex flex-col gap-1 w-full max-w-110">
      <BodyText weight="semibold">
        {label} {required && <span className="text-red-500">*</span>}
      </BodyText>

      <div className="flex gap-2">
        <div className="w-32 shrink-0">
          <SearchableSelect
            value={countryCode}
            onValueChange={onCountryChange}
            options={dialCodeOptions}
            placeholder="Code"
            disabled={disabled}
            invalid={!!validation}
            fieldText={(option) => getDialCode(option.value)}
            contentClassName="w-72 data-[chips=true]:min-w-72"
            className={cn(baseClass, "bg-white text-base lg:text-lg")}
            startIcon={icon}
          />
        </div>

        <input
          type="tel"
          inputMode="tel"
          value={number}
          onChange={(e) => onNumberChange(e.target.value.replace(/\D/g, ""))}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={!!validation}
          onBlur={onBlur}
          className={cn(baseClass, "h-14 text-base lg:text-lg")}
        />
      </div>

      {validation && (
        <BodyText size="small" textColor="text-red-500">
          {validation}
        </BodyText>
      )}
    </div>
  );
};

export default PhoneInputBase;
