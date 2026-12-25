"use client";

import { FC, useEffect, useRef } from "react";
import { useController, useWatch } from "react-hook-form";
import PhoneInputBase from "./PhoneInputBase";
import { getDialCode } from "@/features/intake-form/lib/dialCodes";

export type PhoneFormInputProps = {
  label: string;
  countryName: string;
  numberName: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  followCountryName?: string; // name of a country field to copy the code from
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onBlur?: () => void;
};

const PhoneFormInput: FC<PhoneFormInputProps> = ({
  countryName,
  numberName,
  control,
  followCountryName,
  className,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onBlur,
  ...inputProps
}) => {
  const country = useController({ name: countryName, control });
  const number = useController({ name: numberName, control });

  // Keep an eye on the country field we should follow
  const followed = useWatch({ control, name: followCountryName ?? "" });
  const previous = useRef(followed);

  useEffect(() => {
    if (!followCountryName) return;
    // Only react when the country really changed to something with a phone code
    if (followed && followed !== previous.current && getDialCode(followed)) {
      country.field.onChange(followed);
    }
    previous.current = followed;
  }, [followed, followCountryName, country.field]);

  return (
    <div
      className={className}
      data-error={!!(country.fieldState.error || number.fieldState.error)}
    >
      <PhoneInputBase
        {...inputProps}
        countryCode={country.field.value ?? ""}
        number={number.field.value ?? ""}
        onCountryChange={country.field.onChange}
        onNumberChange={number.field.onChange}
        onBlur={number.field.onBlur}
        validation={
          number.fieldState.error?.message ?? country.fieldState.error?.message
        }
      />
    </div>
  );
};

export default PhoneFormInput;
