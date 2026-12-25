import { FC } from "react";
import { Controller } from "react-hook-form";
import InputBase, { InputBaseProps } from "./InputBase";

type FormInputProps = InputBaseProps & {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  className?: string;
};

const FormInput: FC<FormInputProps> = ({
  name,
  control,
  className,
  ...inputProps
}) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div className={className} data-error={!!fieldState.error}>
          <InputBase
            {...inputProps}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            validation={fieldState.error?.message}
          />
        </div>
      )}
    />
  );
};

export default FormInput;
