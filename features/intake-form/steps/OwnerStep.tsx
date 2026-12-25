"use client";

import { Control } from "react-hook-form";
import Heading from "@/components/elements/text/Heading";
import BodyText from "@/components/elements/text/BodyText";
import { IntakeFormValues } from "../schema";
import FormInput from "../inputs/TextInput/FormInput";
import PhoneFormInput from "../inputs/PhoneInput/PhoneFormInput";
import AddressFields from "../components/AddressFields";
import SelectFormInput from "../inputs/SelectInput/SelectFormInput";
import { countryOptions } from "../lib/countries";
import FieldFollower from "../components/FieldFollower";

export default function OwnerStep({
  control,
}: {
  control: Control<IntakeFormValues>;
}) {
  return (
    <div className="flex flex-col gap-4 [&_.max-w-110]:max-w-none">
      <Heading size="medium">Owner Details</Heading>

      <FormInput
        name="owner.owner_name"
        label="Owner's Name"
        control={control}
        required
        widthFull
        hint="The person who will accompany the pet, or the name your pet’s travel documents will be issued under."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormInput
          name="owner.email_address"
          label="Email address"
          keyboardType="email"
          control={control}
          required
          widthFull
        />
        <PhoneFormInput
          label="Contact number"
          countryName="owner.origin_contact_country"
          numberName="owner.origin_contact_number"
          control={control}
          required
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-gray-200 pt-6">
        <div className="flex flex-col gap-1">
          <BodyText weight="semibold">
            Owner&apos;s address <span className="text-red-500">*</span>
          </BodyText>
          <BodyText size="small" textColor="text-gray-600">
            Where is your pet now?
          </BodyText>
        </div>

        <AddressFields
          control={control}
          prefix="owner.origin_address"
          countryName="owner.origin_address.country"
        />

        <SelectFormInput
          name="owner.origin_address.country"
          control={control}
          label="Country"
          placeholder="Type or select a country"
          options={countryOptions}
          inlineSearch
          required
        />
      </div>

      <FieldFollower
        control={control}
        from="owner.origin_contact_country"
        to="owner.origin_address.country"
      />
      <FieldFollower
        control={control}
        from="owner.origin_address.country"
        to="owner.origin_contact_country"
      />
    </div>
  );
}
