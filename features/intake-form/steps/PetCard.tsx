"use client";

import { FC } from "react";
import { Control, useWatch } from "react-hook-form";
import dayjs from "dayjs";
import BodyText from "@/components/elements/text/BodyText";
import type { IntakeFormValues } from "../schema";
import { sexOptions, speciesOptions, yesNoOptions } from "../options";
import { Trash2Icon } from "lucide-react";
import FormInput from "../inputs/TextInput/FormInput";
import RadioFormInput from "../inputs/RadioInput/RadioFormInput";
import SelectFormInput from "../inputs/SelectInput/SelectFormInput";
import DateFormInput from "../inputs/DateInput/DateInputForm";
import { formatAge } from "../lib/age";
import DigitsFormInput from "../inputs/DigitsInput/DigitsFormInput";
import FileFormInput from "../inputs/FileInput/FileFormInput";

type PetCardProps = {
  control: Control<IntakeFormValues>;
  index: number;
  canRemove: boolean;
  onRemove: () => void;
};

const twoColumns = "grid grid-cols-1 gap-4 md:grid-cols-2";

const PetCard: FC<PetCardProps> = ({ control, index, canRemove, onRemove }) => {
  const hasMicrochip = useWatch({
    control,
    name: `pets.${index}.has_microchip`,
  });
  const hasMedical = useWatch({
    control,
    name: `pets.${index}.medical_conditions`,
  });
  const hasBehavior = useWatch({
    control,
    name: `pets.${index}.behavioral_tendencies`,
  });
  const dateOfBirth = useWatch({
    control,
    name: `pets.${index}.date_of_birth`,
  });
  const today = dayjs().format("YYYY-MM-DD");

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-gray-300 p-4 [&_.max-w-110]:max-w-none">
      <div className="flex items-center justify-between">
        <BodyText weight="semibold">Pet {index + 1}</BodyText>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-sm text-red-600 hover:underline"
          >
            <Trash2Icon className="size-5" />
          </button>
        )}
      </div>

      <div className={twoColumns}>
        <FormInput
          name={`pets.${index}.pet_name`}
          control={control}
          label="Pet's name"
          widthFull
          required
        />
        <RadioFormInput
          name={`pets.${index}.pet_species`}
          control={control}
          label="Is your pet a cat or a dog?"
          direction="horizontal"
          options={speciesOptions}
          required
        />
      </div>

      <div className={twoColumns}>
        <FormInput
          name={`pets.${index}.breed`}
          control={control}
          label="Breed"
          widthFull
          required
        />
        <FormInput
          name={`pets.${index}.color`}
          control={control}
          label="Color / markings"
          widthFull
          required
        />
      </div>

      <div className={twoColumns}>
        <SelectFormInput
          name={`pets.${index}.sex`}
          control={control}
          label="Sex"
          options={sexOptions}
          required
        />
        <FormInput
          name={`pets.${index}.weight_kg`}
          control={control}
          label="Weight (kg) — an estimate is okay"
          keyboardType="number"
          widthFull
          required
        />
      </div>

      <div className={twoColumns}>
        <div className="flex flex-col gap-1">
          <DateFormInput
            name={`pets.${index}.date_of_birth`}
            control={control}
            label="Date of birth"
            displayFormat="MMMM D, YYYY"
            enableYearSelect
            yearNav
            maxDate={today}
            widthFull
            required
          />
          {dateOfBirth && formatAge(dateOfBirth) && (
            <BodyText size="small" textColor="text-gray-600">
              Age: {formatAge(dateOfBirth)}
            </BodyText>
          )}
        </div>
      </div>

      <RadioFormInput
        name={`pets.${index}.has_microchip`}
        control={control}
        label="Does your pet have a microchip?"
        direction="horizontal"
        options={yesNoOptions}
        required
      />
      {hasMicrochip === "yes" && (
        <div className={twoColumns}>
          <DigitsFormInput
            name={`pets.${index}.microchip_number`}
            control={control}
            label="Microchip number (15 digits)"
            placeholder="985-112-345-678-901"
            required
          />
          <DateFormInput
            name={`pets.${index}.microchip_implant_date`}
            control={control}
            label="Microchip implant date"
            displayFormat="MMMM D, YYYY"
            enableYearSelect
            yearNav
            maxDate={today}
            widthFull
          />
        </div>
      )}

      <RadioFormInput
        name={`pets.${index}.medical_conditions`}
        control={control}
        label="Does your pet have any medical conditions?"
        direction="horizontal"
        options={yesNoOptions}
        required
      />
      {hasMedical === "yes" && (
        <FormInput
          name={`pets.${index}.medical_conditions_details`}
          control={control}
          label="Please describe the medical conditions"
          keyboardType="paragraph"
          rows={4}
          widthFull
          required
        />
      )}

      <RadioFormInput
        name={`pets.${index}.behavioral_tendencies`}
        control={control}
        label="Does your pet have any behavioral tendencies we should know about?"
        direction="horizontal"
        options={yesNoOptions}
        required
      />
      {hasBehavior === "yes" && (
        <FormInput
          name={`pets.${index}.behavioral_tendencies_details`}
          control={control}
          label="Please describe the behavior"
          keyboardType="paragraph"
          rows={4}
          widthFull
          required
        />
      )}

      <FileFormInput
        name={`pets.${index}.pet_photo`}
        control={control}
        label="Pet photo"
        description="A clear, recent photo. JPG or PNG, up to 10 MB."
        accept="image/jpeg,image/png"
        required
      />
    </div>
  );
};

export default PetCard;
