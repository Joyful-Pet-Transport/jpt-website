"use client";

import { ChangeEvent, FC, useRef, useState } from "react";
import { PlusIcon } from "lucide-react";
import FileTile from "./FileTile";
import BodyText from "@/components/elements/text/BodyText";

export type MultiFileInputBaseProps = {
  label: string;
  description?: string;
  accept?: string;
  maxSizeMB?: number;
  maxFiles?: number;
  files: File[];
  onChange: (files: File[]) => void;
  validation?: string;
  required?: boolean;
  disabled?: boolean;
};

const MultiFileInputBase: FC<MultiFileInputBaseProps> = ({
  label,
  description,
  accept = "image/jpeg,image/png,application/pdf,.docx",
  maxSizeMB = 5,
  maxFiles = 10,
  files,
  onChange,
  validation,
  required,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");

  const handlePick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (picked.length === 0) return;

    const limit = maxSizeMB * 1024 * 1024;
    const small = picked.filter((f) => f.size <= limit);
    const room = maxFiles - files.length;
    const accepted = small.slice(0, room);

    const messages: string[] = [];
    if (small.length < picked.length) {
      messages.push(
        `Some files were too big. The maximum is ${maxSizeMB} MB each.`,
      );
    }
    if (small.length > room) {
      messages.push(`You can add up to ${maxFiles} files.`);
    }
    setNotice(messages.join(" "));

    if (accepted.length > 0) onChange([...files, ...accepted]);
  };

  const handleRemove = (index: number) => {
    setNotice("");
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="flex w-full max-w-110 flex-col gap-2">
      <BodyText weight="semibold">
        {label}
        {required && <span className="text-red-500">*</span>}
      </BodyText>
      {description && (
        <BodyText size="small" textColor="text-gray-600">
          {description}
        </BodyText>
      )}

      {files.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {files.map((file, index) => (
              <FileTile
                key={`${file.name}-${file.size}-${index}`}
                file={file}
                onRemove={() => handleRemove(index)}
                disabled={disabled}
              />
            ))}
          </div>
          <BodyText size="small" textColor="text-gray-500">
            {files.length} of {maxFiles} files
          </BodyText>
        </>
      )}

      {files.length < maxFiles && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className="inline-flex items-center gap-2 self-start rounded-md border border-gray-300 bg-white px-4 py-2 text-base hover:bg-gray-50 disabled:opacity-50"
        >
          <PlusIcon className="size-4" />
          {files.length === 0 ? "Choose files" : "Add more files"}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        onChange={handlePick}
        className="hidden"
      />

      {(notice || validation) && (
        <BodyText size="small" textColor="text-red-500">
          {notice || validation}
        </BodyText>
      )}
    </div>
  );
};

export default MultiFileInputBase;
