"use client";

import { FC, ReactNode, useState } from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  useComboboxAnchor,
} from "@/features/intake-form/inputs/ui/combobox";
import { cn } from "@/lib/utils";
import { Option } from "../Options";
import { InputGroupAddon } from "@/features/intake-form/inputs/ui/input-group";

type SearchableSelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  fieldText?: (option: Option) => string;
  contentClassName?: string;
  startIcon?: ReactNode;
};

const SearchableSelect: FC<SearchableSelectProps> = ({
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  invalid,
  className,
  fieldText,
  contentClassName,
  startIcon,
}) => {
  const [query, setQuery] = useState("");
  const anchorRef = useComboboxAnchor();

  const selected = options.find((o) => o.value === value) ?? null;

  // Names that start with what was typed come first, then names that contain it
  const typed = query.trim().toLowerCase();
  const visibleOptions =
    typed === ""
      ? options
      : [
          ...options.filter((o) => o.label.toLowerCase().startsWith(typed)),
          ...options.filter(
            (o) =>
              !o.label.toLowerCase().startsWith(typed) &&
              o.label.toLowerCase().includes(typed),
          ),
        ];

  return (
    <Combobox
      items={options}
      filteredItems={visibleOptions}
      value={selected}
      onValueChange={(option) => onValueChange(option?.value ?? "")}
      onInputValueChange={(text, details) =>
        setQuery(details.reason === "input-change" ? text : "")
      }
      itemToStringLabel={(option) =>
        fieldText ? fieldText(option) : option.label
      }
      isItemEqualToValue={(a, b) => a.value === b.value}
    >
      <div ref={anchorRef} className="w-full">
        <ComboboxInput
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={invalid}
          className={cn(
            "h-14 shadow-none",
            "**:data-[slot=input-group-control]:h-full **:data-[slot=input-group-control]:text-base lg:**:data-[slot=input-group-control]:text-lg",
            className,
          )}
        >
          {startIcon && (
            <InputGroupAddon align="inline-start">{startIcon}</InputGroupAddon>
          )}
        </ComboboxInput>
      </div>
      <ComboboxContent
        anchor={anchorRef}
        className={cn("bg-white shadow-lg", contentClassName)}
      >
        <ComboboxEmpty>No match found</ComboboxEmpty>
        <ComboboxList>
          {(option: Option) => (
            <ComboboxItem
              key={option.value}
              value={option}
              className="px-3 py-2 text-base"
            >
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

export default SearchableSelect;
