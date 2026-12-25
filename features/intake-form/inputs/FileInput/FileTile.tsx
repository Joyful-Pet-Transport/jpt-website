"use client";

import { FC, useMemo } from "react";
import Image from "next/image";
import { FileTextIcon, Trash2Icon } from "lucide-react";
import { formatSize } from "./FilePreview";

type FileTileProps = {
  file: File;
  onRemove?: () => void;
  disabled?: boolean;
  compact?: boolean;
};

const FileTile: FC<FileTileProps> = ({
  file,
  onRemove,
  disabled,
  compact = false,
}) => {
  const previewUrl = useMemo(
    () => (file.type.startsWith("image/") ? URL.createObjectURL(file) : null),
    [file],
  );
  const extension = file.name.includes(".")
    ? file.name.split(".").pop()?.toUpperCase()
    : "FILE";

  return (
    <div className="relative overflow-hidden rounded-md border border-gray-300 bg-white">
      {previewUrl ? (
        <Image
          src={previewUrl}
          alt={file.name}
          width={200}
          height={200}
          unoptimized
          className="aspect-square w-full object-cover"
        />
      ) : (
        <div className="flex aspect-square w-full flex-col items-center justify-center gap-1 bg-gray-100 text-gray-500">
          <FileTextIcon className={compact ? "size-5" : "size-8"} />
          <span className={compact ? "text-xs" : "text-sm font-medium"}>
            {extension}
          </span>
        </div>
      )}

      <div className={compact ? "p-1.5" : "p-2"}>
        <p
          className={
            compact
              ? "truncate text-xs font-medium"
              : "truncate text-sm font-medium"
          }
        >
          {file.name}
        </p>
        <p
          className={
            compact ? "text-[11px] text-gray-500" : "text-xs text-gray-500"
          }
        >
          {formatSize(file.size)}
        </p>
      </div>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Remove ${file.name}`}
          className="absolute top-1.5 right-1.5 rounded-full bg-white p-1.5 text-gray-600 shadow hover:bg-red-50 hover:text-red-600"
        >
          <Trash2Icon className="size-4" />
        </button>
      )}
    </div>
  );
};

export default FileTile;
