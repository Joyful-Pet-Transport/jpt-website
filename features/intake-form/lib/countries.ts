import { getCodes } from "country-list";
import type { Option } from "@/components/elements/input/SelectInput/Options";

// The browser knows the everyday English name of every country
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

// A few names that read oddly, so we spell them our way
const nameOverrides: Record<string, string> = {
  HK: "Hong Kong",
  MO: "Macau",
  CD: "Congo (DRC)",
  CG: "Congo (Republic)",
  KR: "South Korea",
  KP: "North Korea",
  US: "United States of America (USA)",
};

export const countryOptions: Option[] = getCodes()
  .map((code) => ({
    value: code,
    label: nameOverrides[code] ?? regionNames.of(code) ?? code,
  }))
  .sort((a, b) => a.label.localeCompare(b.label));