"use client";

import { FC } from "react";
import { Control, useFieldArray } from "react-hook-form";
import PetCard from "./PetCard";
import { emptyPet, type IntakeFormValues } from "../schema";
import Heading from "@/components/elements/text/Heading";

type PetsStepProps = {
  control: Control<IntakeFormValues>;
};

const PetsStep: FC<PetsStepProps> = ({ control }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "pets",
  });

  return (
    <div className="flex flex-col gap-6">
      <Heading size="medium">Pet Details</Heading>
      {fields.map((field, index) => (
        <PetCard
          key={field.id}
          control={control}
          index={index}
          canRemove={fields.length > 1}
          onRemove={() => remove(index)}
        />
      ))}

      <button
        type="button"
        onClick={() => append(emptyPet)}
        className="rounded-md border border-dashed border-gray-400 py-3 text-base text-gray-700 hover:bg-gray-50"
      >
        + Add another pet
      </button>
    </div>
  );
};

export default PetsStep;
