"use client";

import { FC } from "react";
import { useWatch } from "react-hook-form";
import SelectFormInput from "@/components/elements/input/SelectInput/SelectFormInput";
import ResetOnChange from "@/components/forms/ResetOnChange";
import { usStateOptions } from "@/lib/usStates";
import PhAddressFields from "./PhAddressFields";
import FormInput from "@/components/elements/input/TextInput/FormInput";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Control = any;

// PH, US and "everything else" have different fields
const addressKind = (country: unknown) =>
  country === "PH" || country === "US" ? country : "other";

type AddressFieldsProps = {
  control: Control;
  prefix: string; // e.g. "owner.origin_address"
  countryName: string; // e.g. "owner.origin_address.country"
  withStreet2?: boolean;
};

const AddressFields: FC<AddressFieldsProps> = ({
  control,
  prefix,
  countryName,
  withStreet2 = false,
}) => {
  const country = useWatch({ control, name: countryName });
  const kind = addressKind(country);

  const resets = [
    "region",
    "province_or_state",
    "city",
    "barangay",
    "postal_code",
  ].map((field) => (
    <ResetOnChange
      key={field}
      control={control}
      parent={countryName}
      child={`${prefix}.${field}`}
      getKey={addressKind}
    />
  ));

  const street = (
    <>
      <FormInput
        control={control}
        name={`${prefix}.street`}
        label="Street"
        required
      />
      {withStreet2 && (
        <FormInput
          control={control}
          name={`${prefix}.street2`}
          label="Street Line 2"
        />
      )}
    </>
  );

  if (kind === "PH") {
    return (
      <div className="flex flex-col gap-4">
        {resets}
        <PhAddressFields control={control} prefix={prefix} />
        {street}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            control={control}
            name={`${prefix}.postal_code`}
            label="Postal code"
            placeholder="00000 if none"
            required
          />
        </div>
      </div>
    );
  }

  if (kind === "US") {
    return (
      <div className="flex flex-col gap-4">
        {street}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          {resets}
          <FormInput
            control={control}
            name={`${prefix}.city`}
            label="City"
            required
          />
          <SelectFormInput
            control={control}
            name={`${prefix}.province_or_state`}
            label="State"
            placeholder="Select state..."
            options={usStateOptions}
            inlineSearch
            required
          />
          <FormInput
            control={control}
            name={`${prefix}.postal_code`}
            label="ZIP code"
            placeholder="00000 if none"
            required
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {street}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
        {resets}
        <FormInput
          control={control}
          name={`${prefix}.city`}
          label="City"
          required
        />
        <FormInput
          control={control}
          name={`${prefix}.province_or_state`}
          label="Province or State"
          required
        />
        <FormInput
          control={control}
          name={`${prefix}.postal_code`}
          label="Postal code"
          placeholder="00000 if none"
          required
        />
      </div>
    </div>
  );
};

export default AddressFields;
