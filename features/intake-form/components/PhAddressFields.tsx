"use client";

import { FC } from "react";
import { useController, useWatch } from "react-hook-form";
import SelectBase from "@/features/intake-form/inputs/SelectInput/SelectBase";
import ResetOnChange from "@/features/intake-form/components/ResetOnChange";
import { useAsyncOptions } from "@/features/intake-form/lib/useAsyncOptions";
import {
  getBarangays,
  getCities,
  getProvinces,
  getRegions,
  PlaceOption,
} from "@/features/intake-form/lib/phAddress";
import FormInput from "@/features/intake-form/inputs/TextInput/FormInput";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Control = any;

const findCode = (options: PlaceOption[], name?: string) =>
  name ? (options.find((o) => o.name === name)?.code ?? null) : null;

// A dropdown that is connected to the form
const PickField: FC<{
  control: Control;
  name: string;
  label: string;
  options: PlaceOption[];
}> = ({ control, name, label, options }) => {
  const { field, fieldState } = useController({ control, name });
  return (
    <div data-error={!!fieldState.error}>
      <SelectBase
        label={label}
        required
        inlineSearch
        placeholder={`Select ${label.toLowerCase()}...`}
        options={options.map((o) => ({ label: o.name, value: o.name }))}
        initialValue={field.value ?? ""}
        onChange={(value) => {
          field.onChange(value as string);
          field.onBlur();
        }}
        validation={fieldState.error?.message}
      />
    </div>
  );
};

type PlaceFieldProps = {
  control: Control;
  name: string;
  label: string;
  options: PlaceOption[];
  loading: boolean;
  waiting?: string;
};

const PlaceField: FC<PlaceFieldProps> = ({
  control,
  name,
  label,
  options,
  loading,
  waiting,
}) => {
  // Not ready yet: show a greyed-out box that says why
  if (waiting || loading) {
    return (
      <SelectBase
        label={label}
        required
        inlineSearch
        disabled
        placeholder={waiting ?? "Loading..."}
        options={[]}
      />
    );
  }
  // The list could not be loaded: let the client type it
  if (options.length === 0) {
    return <FormInput control={control} name={name} label={label} required />;
  }
  return (
    <PickField control={control} name={name} label={label} options={options} />
  );
};

type PhAddressFieldsProps = {
  control: Control;
  prefix: string; // for example "owner.origin_address"
};

const PhAddressFields: FC<PhAddressFieldsProps> = ({ control, prefix }) => {
  const names = {
    region: `${prefix}.region`,
    province: `${prefix}.province_or_state`,
    city: `${prefix}.city`,
    barangay: `${prefix}.barangay`,
  };

  const region = useWatch({ control, name: names.region }) as
    | string
    | undefined;
  const province = useWatch({ control, name: names.province }) as
    | string
    | undefined;
  const city = useWatch({ control, name: names.city }) as string | undefined;

  const regions = useAsyncOptions(getRegions, "all");
  const regionCode = findCode(regions.options, region);

  const provinces = useAsyncOptions(getProvinces, regionCode);
  const provinceCode = findCode(provinces.options, province);

  const cities = useAsyncOptions(getCities, provinceCode);
  const cityCode = findCode(cities.options, city);

  const barangays = useAsyncOptions(getBarangays, cityCode);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-end">
      <ResetOnChange
        control={control}
        parent={names.region}
        child={names.province}
      />
      <ResetOnChange
        control={control}
        parent={names.province}
        child={names.city}
      />
      <ResetOnChange
        control={control}
        parent={names.city}
        child={names.barangay}
      />

      <PlaceField
        control={control}
        name={names.region}
        label="Region"
        options={regions.options}
        loading={regions.loading}
      />
      <PlaceField
        control={control}
        name={names.province}
        label="Province"
        options={provinces.options}
        loading={provinces.loading}
        waiting={region ? undefined : "Choose a region first"}
      />
      <PlaceField
        control={control}
        name={names.city}
        label="City / Municipality"
        options={cities.options}
        loading={cities.loading}
        waiting={province ? undefined : "Choose a province first"}
      />
      <PlaceField
        control={control}
        name={names.barangay}
        label="Barangay"
        options={barangays.options}
        loading={barangays.loading}
        waiting={city ? undefined : "Choose a city first"}
      />
    </div>
  );
};

export default PhAddressFields;
