import { getCountryCallingCode } from "libphonenumber-js";
import type { CountryCode } from "libphonenumber-js";
import { getCodes } from "country-list";
import type { Option } from "@/components/elements/input/SelectInput/Options";
import { countryOptions } from "@/features/intake-form/lib/countries";


// "PH" -> "+63"
export function getDialCode(countryCode: string) {
  try {
    return `+${getCountryCallingCode(countryCode as CountryCode)}`;
  } catch {
    return "";
  }
}

const validCodes = new Set(getCodes());

// Each option: value "PH", label "Philippines (+63)"
export const dialCodeOptions: Option[] = countryOptions
  .filter((o) => validCodes.has(o.value) && getDialCode(o.value) !== "")
  .map((o) => ({
    value: o.value,
    label: `${o.label} (${getDialCode(o.value)})`,
  }));

// ("PH", "09171234567") -> "+63 9171234567"
export function formatPhone(countryCode: string, number: string) {
  if (!number) return "";
  return `${getDialCode(countryCode)} ${number.replace(/^0+/, "")}`.trim();
}