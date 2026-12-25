import { FC } from "react";
import { Controller } from "react-hook-form";
import MultiFileInputBase, {
  MultiFileInputBaseProps,
} from "./MultiFileInputBase";

type MultiFileFormInputProps = Omit<
  MultiFileInputBaseProps,
  "files" | "onChange" | "validation"
> & {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  className?: string;
};

// With a list of files, the form's error can be a list too: pick the first message
function getErrorMessage(error: unknown): string | undefined {
  if (!error) return undefined;
  if (Array.isArray(error)) {
    return error.find((e) => e?.message)?.message;
  }
  return (error as { message?: string }).message;
}

const MultiFileFormInput: FC<MultiFileFormInputProps> = ({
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
          <MultiFileInputBase
            {...inputProps}
            files={field.value ?? []}
            onChange={field.onChange}
            validation={getErrorMessage(fieldState.error)}
          />
        </div>
      )}
    />
  );
};

export default MultiFileFormInput;
