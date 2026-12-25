import {
  Combobox,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  useComboboxAnchor,
} from "@/features/intake-form/inputs/ui/combobox";
import { FC } from "react";
import { cn } from "@/lib/utils";
import { LabeledOption, Option } from "./../Options";
import { CheckIcon } from "lucide-react";
import BodyText from "@/components/elements/text/BodyText";

type MultiSelectDropdownProps = {
  value: string[];
  onValueChange: (v: string[]) => void;
  options: Option[] | LabeledOption[];
  flatOptions: Option[];
  isLabeledOptions: (
    opts: Option[] | LabeledOption[],
  ) => opts is LabeledOption[];
  placeholder: string;
  disabled: boolean;
  validation: boolean;
  baseClass: string;
  getOptionLabel: (val: string) => string;
  multiHints?: boolean;
};

const CheckBox: FC<{ checked: boolean }> = ({ checked }) => (
  <span
    className={cn(
      "flex size-5 shrink-0 items-center justify-center rounded border",
      checked
        ? "border-blue-600 bg-blue-600 text-white"
        : "border-gray-400 bg-white",
    )}
  >
    {checked && <CheckIcon className="size-3.5" />}
  </span>
);

const MultiSelectDropdown: FC<MultiSelectDropdownProps> = ({
  value,
  onValueChange,
  options,
  flatOptions,
  isLabeledOptions,
  placeholder,
  disabled,
  validation,
  baseClass,
  getOptionLabel,
  multiHints = false,
}) => {
  const anchorRef = useComboboxAnchor();

  return (
    <Combobox
      multiple
      value={value.length ? value : null}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onValueChange={(v: any) => onValueChange(v ?? [])}
      disabled={disabled}
      itemToStringLabel={(v: string) => getOptionLabel(v as string)}
      filter={() => true}
    >
      <div
        ref={anchorRef}
        className={cn(baseClass, "text-base lg:text-lg")}
        aria-invalid={validation}
      >
        <ComboboxChips className="flex min-h-0 flex-wrap items-center gap-2 border-0 bg-transparent p-0 shadow-none focus-within:ring-0">
          {value.map((v) => (
            <ComboboxChip className="px-2" key={v} showRemove={multiHints}>
              {getOptionLabel(v)}
            </ComboboxChip>
          ))}

          <ComboboxChipsInput
            placeholder={value.length === 0 ? placeholder : ""}
            readOnly
            className="placeholder:text-neutral-600 text-base lg:text-lg"
          />
        </ComboboxChips>
      </div>
      <ComboboxContent anchor={anchorRef} className="px-3 py-2">
        <ComboboxList>
          {isLabeledOptions(options)
            ? options.map((group) => (
                <ComboboxGroup key={group.label}>
                  <ComboboxLabel className="px-2">
                    <BodyText>{group.label}</BodyText>
                  </ComboboxLabel>
                  {group.options.map((opt) => (
                    <ComboboxItem
                      key={opt.value}
                      value={opt.value}
                      className={cn(
                        "px-2",
                        multiHints && "[&>span.absolute]:hidden",
                      )}
                    >
                      {multiHints ? (
                        <div className="flex items-center gap-3">
                          <CheckBox checked={value.includes(opt.value)} />
                          <BodyText>{opt.label}</BodyText>
                        </div>
                      ) : (
                        <BodyText>{opt.label}</BodyText>
                      )}
                    </ComboboxItem>
                  ))}
                </ComboboxGroup>
              ))
            : flatOptions.map((opt) => (
                <ComboboxItem
                  key={opt.value}
                  value={opt.value}
                  className={cn(
                    "px-2",
                    multiHints && "[&>span.absolute]:hidden",
                  )}
                >
                  {multiHints ? (
                    <div className="flex items-center gap-3">
                      <CheckBox checked={value.includes(opt.value)} />
                      <BodyText>{opt.label}</BodyText>
                    </div>
                  ) : (
                    <BodyText>{opt.label}</BodyText>
                  )}
                </ComboboxItem>
              ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

export default MultiSelectDropdown;
