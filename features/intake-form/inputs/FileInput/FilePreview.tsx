"use client";

import { FC, useMemo } from "react";
import Image from "next/image";
import { FileTextIcon } from "lucide-react";

export function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

type FilePreviewProps = {
  file: File;
  large?: boolean;
};

const FilePreview: FC<FilePreviewProps> = ({ file, large = false }) => {
  // A temporary address the browser gives us so we can show a picked image
  const previewUrl = useMemo(
    () => (file.type.startsWith("image/") ? URL.createObjectURL(file) : null),
    [file],
  );

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      {previewUrl ? (
        <Image
          src={previewUrl}
          alt="Preview of the chosen file"
          width={large ? 128 : 64}
          height={large ? 128 : 64}
          unoptimized
          className={
            large
              ? "size-32 shrink-0 rounded-md object-cover"
              : "size-16 shrink-0 rounded-md object-cover"
          }
        />
      ) : (
        <div
          className={
            large
              ? "flex size-32 shrink-0 items-center justify-center rounded-md bg-gray-100"
              : "flex size-16 shrink-0 items-center justify-center rounded-md bg-gray-100"
          }
        >
          <FileTextIcon className="size-7 text-gray-500" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium">{file.name}</p>
        <p className="text-sm text-gray-500">{formatSize(file.size)}</p>
      </div>
    </div>
  );
};

export default FilePreview;
