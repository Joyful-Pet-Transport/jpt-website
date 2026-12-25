"use client";

import { FC, useState, ChangeEvent } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/features/intake-form/inputs/ui/select";
import { cn } from "@/lib/utils";
import {
  BaseInputClass,
  baseInputValidationClass,
  baseInputDisabledClass,
} from "../InputClass";
import { LabeledOption, Option } from "./Options";
import MultiSelectDropdown from "@/features/intake-form/inputs/SelectInput/components/MultiSelectDropdown";
import SearchableSelect from "@/features/intake-form/inputs/SelectInput/components/SearchableSelect";
import BodyText from "@/components/elements/text/BodyText";

export type SelectType = "default" | "multi";

export type SelectBaseProps = {
  label: string;
  whiteLabel?: boolean;
  placeholder?: string;
  initialValue?: string | string[];
  validation?: string;
  selectType?: SelectType;
  disabled?: boolean;
  required?: boolean;
  options?: Option[] | LabeledOption[];
  searchable?: boolean;
  inlineSearch?: boolean;
  onChange?: (value: string | string[]) => void;
  multiHints?: boolean;
};

const SelectBase: FC<SelectBaseProps> = ({
  label,
  whiteLabel = false,
  placeholder = "Select...",
  initialValue = "",
  validation,
  selectType = "default",
  disabled = false,
  required,
  options = [],
  searchable = false,
  inlineSearch = false,
  onChange,
  multiHints = false,
}) => {
  const [value, setValue] = useState<string | string[]>(
    selectType === "multi"
      ? (initialValue as string[]) || []
      : (initialValue as string),
  );

  const [searchTerm, setSearchTerm] = useState("");

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onChange?.(e.target.value);
  };

  const baseClass = cn(
    BaseInputClass,
    validation
      ? baseInputValidationClass.invalid
      : baseInputValidationClass.valid,
    disabled && baseInputDisabledClass,
  );

  const handleSelectValueChange = (v: string) => {
    setValue(v);
    onChange?.(v);
  };

  const isLabeledOptions = (
    opts: Option[] | LabeledOption[],
  ): opts is LabeledOption[] => opts.length > 0 && "options" in opts[0];

  const flatOptions: Option[] = isLabeledOptions(options)
    ? options.flatMap((g) => g.options)
    : options;

  const getOptionLabel = (val: string) =>
    flatOptions.find((o) => o.value === val)?.label ?? val;

  const handleMultiValueChange = (v: string[] | null) => {
    const next = v ?? [];
    setValue(next);
    onChange?.(next);
  };

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredOptions: Option[] | LabeledOption[] = !searchable
    ? options
    : isLabeledOptions(options)
      ? options
          .map((group) => ({
            ...group,
            options: group.options.filter(
              (opt) =>
                opt.label.toLowerCase().includes(normalizedSearch) ||
                opt.value.toLowerCase().includes(normalizedSearch),
            ),
          }))
          .filter((group) => group.options.length > 0)
      : (options as Option[]).filter(
          (opt) =>
            opt.label.toLowerCase().includes(normalizedSearch) ||
            opt.value.toLowerCase().includes(normalizedSearch),
        );

  return (
    <div className="flex flex-col gap-1 w-full max-w-110">
      <BodyText weight="semibold" white={whiteLabel}>
        {label} {required && <span className="text-red-500">*</span>}
      </BodyText>

      {/* DEFAULT SELECT */}
      {selectType === "default" && !inlineSearch && (
        <Select
          value={(value as string) || undefined}
          onValueChange={handleSelectValueChange}
          disabled={disabled}
        >
          <SelectTrigger
            className={cn(
              baseClass,
              "data-placeholder:text-neutral-600 bg-white text-base lg:text-lg",
            )}
            aria-invalid={!!validation}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent position="popper" className="bg-white shadow-lg">
            {searchable && (
              <div className="py-2">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  className="w-full rounded-sm border border-gray-400 bg-neutral-100 px-2 py-2 text-base lg:text-lg outline-none focus:ring-2 focus:ring-blue-300"
                />
              </div>
            )}
            {isLabeledOptions(filteredOptions)
              ? filteredOptions.map((group) => (
                  <SelectGroup key={group.label}>
                    <SelectLabel>{group.label}</SelectLabel>
                    {group.options.map((opt) => (
                      <SelectItem
                        key={opt.value}
                        value={opt.value}
                        className="px-3 py-2 text-base"
                      >
                        <BodyText>{opt.label}</BodyText>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))
              : (filteredOptions as Option[]).map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <BodyText>{opt.label}</BodyText>
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      )}

      {/* INLINE SEARCH SELECT (type in the field) */}
      {selectType === "default" && inlineSearch && (
        <SearchableSelect
          value={onChange ? (initialValue as string) : (value as string)}
          onValueChange={handleSelectValueChange}
          options={flatOptions}
          placeholder={placeholder}
          disabled={disabled}
          invalid={!!validation}
          className={cn(baseClass, "bg-white text-base lg:text-lg")}
        />
      )}

      {/* MULTI SELECT (shadcn-style dropdown + chips, no icons) */}
      {selectType === "multi" && (
        <MultiSelectDropdown
          value={value as string[]}
          onValueChange={handleMultiValueChange}
          options={options}
          flatOptions={flatOptions}
          isLabeledOptions={isLabeledOptions}
          placeholder={placeholder}
          disabled={disabled}
          validation={!!validation}
          baseClass={baseClass}
          getOptionLabel={getOptionLabel}
          multiHints={multiHints}
        />
      )}

      {validation && (
        <BodyText size="small" textColor="text-red-500">
          {validation}
        </BodyText>
      )}
    </div>
  );
};

export default SelectBase;
