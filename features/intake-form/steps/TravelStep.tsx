"use client";

import { Control, useWatch } from "react-hook-form";
import Heading from "@/components/elements/text/Heading";
import BodyText from "@/components/elements/text/BodyText";
import { IntakeFormValues } from "../schema";
import dayjs from "dayjs";
import RadioFormInput from "../inputs/RadioInput/RadioFormInput";
import DateFormInput from "../inputs/DateInput/DateInputForm";
import FileFormInput from "../inputs/FileInput/FileFormInput";
import FormInput from "../inputs/TextInput/FormInput";
import SelectFormInput from "../inputs/SelectInput/SelectFormInput";
import { countryOptions } from "../lib/countries";
import PhoneFormInput from "../inputs/PhoneInput/PhoneFormInput";
import AddressFields from "../components/AddressFields";
import FieldFollower from "../components/FieldFollower";

export default function TravelStep({
  control,
}: {
  control: Control<IntakeFormValues>;
}) {
  const flightBooked = useWatch({ control, name: "travel.flight_booked" });
  const today = dayjs().format("YYYY-MM-DD");

  return (
    <div className="flex flex-col gap-4 [&_.max-w-110]:max-w-none">
      <Heading size="medium">Travel details</Heading>

      <RadioFormInput
        name="travel.flight_booked"
        label="Do you already have a flight booked?"
        control={control}
        direction="horizontal"
        options={[
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ]}
        required
      />

      {flightBooked === "yes" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DateFormInput
            control={control}
            name="travel.flight_date"
            label="Flight date"
            yearNav
            minDate={today}
            displayFormat="MMMM D, YYYY"
            hint="The date of your flight"
          />
          <FileFormInput
            name="travel.flight_ticket"
            control={control}
            label="Flight ticket"
            description="A PDF or photo. You can also send it later."
          />
        </div>
      )}

      {flightBooked === "no" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            name="travel.estimated_travel_date"
            label="Target Travel Date"
            hint="An estimate is okay."
            control={control}
            required
            widthFull
          />
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-gray-200 pt-6">
        <BodyText weight="semibold" size="large">
          Destination Details
        </BodyText>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SelectFormInput
            name="travel.destination_country"
            control={control}
            label="Destination country"
            placeholder="Type or select a country"
            options={countryOptions}
            inlineSearch
            required
          />
          <PhoneFormInput
            label="Contact number at destination"
            countryName="travel.destination_contact_country"
            numberName="travel.destination_contact_number"
            control={control}
            required
          />
        </div>

        <AddressFields
          control={control}
          prefix="travel.destination_address"
          countryName="travel.destination_country"
          withStreet2
        />
      </div>
      <FieldFollower
        control={control}
        from="travel.destination_contact_country"
        to="travel.destination_country"
      />
      <FieldFollower
        control={control}
        from="travel.destination_country"
        to="travel.destination_contact_country"
      />
    </div>
  );
}
