import { FC } from "react";
import { Controller } from "react-hook-form";
import DateInputBase, { DateInputBaseProps } from "./DateInputBase";

type DateFormInputProps = DateInputBaseProps & {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  className?: string;
};

const DateFormInput: FC<DateFormInputProps> = ({
  name,
  control,
  className,
  ...inputProps
}) => {
  return (
    <div className={className}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <div data-error={!!fieldState.error}>
            <DateInputBase
              {...inputProps}
              initialValue={field.value ?? ""}
              onChange={(value) => {
                field.onChange(value);
                field.onBlur();
              }}
              validation={fieldState.error?.message}
            />
          </div>
        )}
      />
    </div>
  );
};

export default DateFormInput;
