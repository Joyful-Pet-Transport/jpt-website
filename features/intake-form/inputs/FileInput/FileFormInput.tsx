"use client";

import { FC } from "react";
import { Controller } from "react-hook-form";
import FileInputBase, { FileInputBaseProps } from "./FileInputBase";

export type FileFormInputProps = Omit<
  FileInputBaseProps,
  "file" | "onChange" | "validation"
> & {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  className?: string;
};

const FileFormInput: FC<FileFormInputProps> = ({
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
          <FileInputBase
            {...inputProps}
            file={field.value ?? null}
            onChange={field.onChange}
            validation={fieldState.error?.message}
          />
        )}
      />
    </div>
  );
};

export default FileFormInput;
