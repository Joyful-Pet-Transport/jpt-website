"use client";

import { ChangeEvent, FC, useRef, useState } from "react";
import BodyText from "@/components/elements/text/BodyText";
import { Trash2Icon, UploadIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import FilePreview from "./FilePreview";

export type FileInputBaseProps = {
  label: string;
  description: string;
  accept?: string;
  maxSizeMB?: number;
  file: File | null;
  onChange: (file: File | null) => void;
  validation?: string;
  required?: boolean;
  disabled?: boolean;
};

const FileInputBase: FC<FileInputBaseProps> = ({
  label,
  description,
  accept = "image/jpeg,image/png,application/pdf,.docx",
  maxSizeMB = 8,
  file,
  onChange,
  validation,
  required,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sizeError, setSizeError] = useState("");

  const handlePick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;

    if (picked.size > maxSizeMB * 1024 * 1024) {
      setSizeError(`That file is too big. The maximum is ${maxSizeMB} MB.`);
      return;
    }
    setSizeError("");
    onChange(picked);
  };

  const handleRemove = () => {
    setSizeError("");
    onChange(null);
  };
  const error = sizeError || validation;

  return (
    <div className="flex flex-col gap-1 w-full max-w-110" data-error={!!error}>
      <BodyText weight="semibold">
        {label}
        {required && <span className="text-red-500">*</span>}
      </BodyText>
      {description && <BodyText size="small">{description}</BodyText>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handlePick}
        disabled={disabled}
        className="hidden"
      />

      {file ? (
        <div className="flex items-center gap-3 rounded-md border border-gray-300 bg-white p-3">
          <FilePreview file={file} />

          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            aria-label="Remove file"
            className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2Icon className="size-5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className={cn(
            "flex h-14 items-center justify-center gap-2 rounded-md border border-dashed bg-white text-base text-gray-600 hover:bg-gray-50",
            error ? "border-red-500" : "border-gray-400",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <UploadIcon className="size-5" />
          Choose a file
        </button>
      )}

      {error && (
        <BodyText size="small" textColor="text-red-500">
          {error}
        </BodyText>
      )}
    </div>
  );
};

export default FileInputBase;
