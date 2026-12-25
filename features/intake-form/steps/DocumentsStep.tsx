"use client";

import { FC } from "react";
import { Control, useWatch } from "react-hook-form";
import BodyText from "@/components/elements/text/BodyText";
import type { IntakeFormValues } from "../schema";
import Heading from "@/components/elements/text/Heading";
import { platformOptions, referralOptions } from "../options";
import FileFormInput from "@/features/intake-form/inputs/FileInput/FileFormInput";
import MultiFileFormInput from "@/features/intake-form/inputs/FileInput/MultiFileFormInput";
import SelectFormInput from "../inputs/SelectInput/SelectFormInput";
import FormInput from "../inputs/TextInput/FormInput";

type DocumentsStepProps = {
  control: Control<IntakeFormValues>;
};

const ACCEPT = "application/pdf,image/jpeg,image/png";

const DocumentsStep: FC<DocumentsStepProps> = ({ control }) => {
  const pets = useWatch({ control, name: "pets" }) ?? [];
  const sources = useWatch({ control, name: "referral.sources" }) ?? [];

  return (
    <div className="flex flex-col gap-8 [&_.max-w-110]:max-w-none">
      <Heading size="medium">Document Uploads</Heading>
      <BodyText>
        These documents are needed for your pet&apos;s travel, but you can send
        them later if you don&apos;t have them yet. PDF, Word, JPG or PNG, up to
        10 MB each.
      </BodyText>

      <section className="flex flex-col gap-4">
        <BodyText weight="semibold">Owner&apos;s documents</BodyText>
        <FileFormInput
          name="documents.passport"
          control={control}
          label="Owner's passport"
          description="The passport of the person the pet's travel documents will be under. A clear photo or scan of the photo page."
          accept={ACCEPT}
        />
      </section>

      {pets.map((pet, index) => (
        <section
          key={index}
          className="flex flex-col gap-4 rounded-lg border border-gray-300 p-4"
        >
          <BodyText weight="semibold">
            {pet.pet_name || `Pet ${index + 1}`}&apos;s documents
          </BodyText>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
            <MultiFileFormInput
              control={control}
              name={`pets.${index}.vet_records`}
              label="Vet records"
              description="Add every page or picture of the vet card. PDF, Word, JPG or PNG, up to 5 MB each."
            />
            <div className="flex flex-col gap-4">
              <FileFormInput
                name={`pets.${index}.titer_result`}
                control={control}
                label="Rabies titer test result"
                description="Only if you already have one."
                accept={ACCEPT}
              />
              {pet.has_microchip === "yes" && (
                <FileFormInput
                  name={`pets.${index}.microchip_certificate`}
                  control={control}
                  label="Microchip certificate"
                  description="Certificate when the microchip was implanted."
                  accept={ACCEPT}
                />
              )}
              <FileFormInput
                name={`pets.${index}.other_document`}
                control={control}
                label="Other document"
                description="Anything else you think is useful."
                accept={ACCEPT}
              />
            </div>
          </div>
        </section>
      ))}

      <section className="flex flex-col gap-4">
        <BodyText weight="semibold">How did you find us?</BodyText>

        <SelectFormInput
          name="referral.sources"
          control={control}
          label="Select all that apply"
          selectType="multi"
          placeholder="Select..."
          options={referralOptions}
          required
          multiHints
        />

        {sources.includes("personal") && (
          <FormInput
            name="referral.personal_name"
            control={control}
            label="Who referred you?"
            required
          />
        )}
        {sources.includes("social") && (
          <SelectFormInput
            name="referral.social_platform"
            control={control}
            label="Which platform?"
            options={platformOptions}
            required
          />
        )}
        {sources.includes("vet") && (
          <FormInput
            name="referral.vet_clinic"
            control={control}
            label="Name of the veterinary clinic"
            required
          />
        )}
        {sources.includes("other") && (
          <FormInput
            name="referral.other"
            control={control}
            label="Please tell us how you found us"
            required
          />
        )}
        <FormInput
          name="referral.note"
          control={control}
          label="Anything else you'd like us to know? (optional)"
          keyboardType="paragraph"
          rows={4}
        />
      </section>
    </div>
  );
};

export default DocumentsStep;
