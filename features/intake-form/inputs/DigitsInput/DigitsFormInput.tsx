"use client";

import { FC } from "react";
import { Controller } from "react-hook-form";
import DigitsInputBase, { DigitsInputBaseProps } from "./DigitsInputBase";

export type DigitsFormInputProps = Omit<
  DigitsInputBaseProps,
  "value" | "onChange" | "validation" | "onBlur"
> & {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  className?: string;
};

const DigitsFormInput: FC<DigitsFormInputProps> = ({
  name,
  control,
  className,
  ...inputProps
}) => {
  return (
    <div className={className}>
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <DigitsInputBase
            {...inputProps}
            value={field.value ?? ""}
            onChange={field.onChange}
            validation={fieldState.error?.message}
            onBlur={field.onBlur}
          />
        )}
      />
    </div>
  );
};

export default DigitsFormInput;
