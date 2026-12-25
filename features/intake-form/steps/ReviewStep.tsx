"use client";

import { FC, ReactNode } from "react";
import { Control, useWatch } from "react-hook-form";
import dayjs from "dayjs";
import BodyText from "@/components/elements/text/BodyText";
import Heading from "@/components/elements/text/Heading";
import {
  labelFor,
  platformOptions,
  referralOptions,
  sexOptions,
  speciesOptions,
} from "../options";
import type { IntakeFormValues } from "../schema";
import FilePreview from "../inputs/FileInput/FilePreview";
import FileTile from "../inputs/FileInput/FileTile";
import { formatPhone } from "../lib/dialCodes";
import { formatAddress } from "../lib/formatAddress";
import { formatAge } from "../lib/age";
import { formatDigits } from "../lib/formatDigits";

type ReviewStepProps = {
  control: Control<IntakeFormValues>;
  onEdit: (step: number) => void;
};

const DASH = "—";
const show = (v?: string) => (v && v.trim() ? v : DASH);
const showDate = (v?: string) => (v ? dayjs(v).format("MMMM D, YYYY") : DASH);

const Section: FC<{
  title: string;
  onEdit: () => void;
  children: ReactNode;
}> = ({ title, onEdit, children }) => (
  <section className="flex flex-col gap-3 rounded-lg border border-gray-300 p-4">
    <div className="flex items-center justify-between">
      <BodyText weight="semibold">{title}</BodyText>
      <button
        type="button"
        onClick={onEdit}
        className="text-sm text-blue-600 hover:underline"
      >
        Edit
      </button>
    </div>
    <div className="flex flex-col gap-2">{children}</div>
  </section>
);

const Row: FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="grid grid-cols-1 gap-1 md:grid-cols-3 md:items-baseline">
    <BodyText size="small" textColor="text-gray-600">
      {label}
    </BodyText>
    <div className="wrap-break-word md:col-span-2">
      <BodyText>{value}</BodyText>
    </div>
  </div>
);

const FileRow: FC<{ label: string; file?: File | null; large?: boolean }> = ({
  label,
  file,
  large,
}) => (
  <div className="grid grid-cols-1 gap-1 md:grid-cols-3 md:items-start">
    <BodyText size="small" textColor="text-gray-600" className="md:pt-2">
      {label}
    </BodyText>
    <div className="md:col-span-2">
      {file ? (
        <div className="rounded-md border border-gray-200 p-2">
          <FilePreview file={file} large={large} />
        </div>
      ) : (
        <BodyText size="small" textColor="text-gray-500">
          Not added yet
        </BodyText>
      )}
    </div>
  </div>
);
const FileListRow: FC<{ label: string; files: File[] }> = ({
  label,
  files,
}) => (
  <div className="grid grid-cols-1 gap-1 md:grid-cols-3 md:items-start">
    <BodyText size="small" textColor="text-gray-600" className="md:pt-2">
      {label}
    </BodyText>
    <div className="flex flex-col gap-2 md:col-span-2">
      {files.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {files.map((file, i) => (
            <FileTile
              key={`${file.name}-${file.size}-${i}`}
              file={file}
              compact
            />
          ))}
        </div>
      ) : (
        <BodyText size="small" textColor="text-gray-500">
          Not added yet
        </BodyText>
      )}
    </div>
  </div>
);

const ReviewStep: FC<ReviewStepProps> = ({ control, onEdit }) => {
  const values = useWatch({ control }) as IntakeFormValues;
  const { owner, travel, pets, documents, referral } = values;

  return (
    <div className="flex flex-col gap-6">
      <Heading size="medium">Review your answers</Heading>
      <BodyText>
        Please check that everything is correct. Press Edit on a section to
        change it, or Submit at the bottom to send your answers to our team.
      </BodyText>

      <Section title="Owner details" onEdit={() => onEdit(1)}>
        <Row label="Owner's name" value={show(owner.owner_name)} />
        <Row label="Email address" value={show(owner.email_address)} />
        <Row
          label="Contact number"
          value={
            formatPhone(
              owner.origin_contact_country,
              owner.origin_contact_number,
            ) || DASH
          }
        />
        <Row
          label="Address"
          value={formatAddress(
            owner.origin_address,
            owner.origin_address.country,
          )}
        />
      </Section>

      <Section title="Travel details" onEdit={() => onEdit(2)}>
        <Row
          label="Flight booked"
          value={
            travel.flight_booked === "yes"
              ? "Yes"
              : travel.flight_booked === "no"
                ? "No"
                : DASH
          }
        />
        {travel.flight_booked === "yes" && (
          <>
            <Row label="Flight date" value={showDate(travel.flight_date)} />
            <FileRow label="Flight ticket" file={travel.flight_ticket} />
          </>
        )}
        {travel.flight_booked === "no" && (
          <Row
            label="Target travel date"
            value={show(travel.estimated_travel_date)}
          />
        )}
        <Row
          label="Destination address"
          value={formatAddress(
            travel.destination_address,
            travel.destination_country,
          )}
        />
        <Row
          label="Contact number at destination"
          value={
            formatPhone(
              travel.destination_contact_country,
              travel.destination_contact_number,
            ) || DASH
          }
        />
      </Section>

      {pets.map((pet, index) => (
        <Section
          key={index}
          title={`Pet ${index + 1}: ${pet.pet_name || DASH}`}
          onEdit={() => onEdit(3)}
        >
          <Row
            label="Species"
            value={
              pet.pet_species ? labelFor(speciesOptions, pet.pet_species) : DASH
            }
          />
          <Row label="Breed" value={show(pet.breed)} />
          <Row label="Color / markings" value={show(pet.color)} />
          <Row
            label="Sex"
            value={pet.sex ? labelFor(sexOptions, pet.sex) : DASH}
          />
          <Row
            label="Date of birth"
            value={
              pet.date_of_birth
                ? `${showDate(pet.date_of_birth)} (${formatAge(pet.date_of_birth)})`
                : DASH
            }
          />
          <Row
            label="Weight"
            value={pet.weight_kg ? `${pet.weight_kg} kg` : DASH}
          />
          <Row
            label="Microchip number"
            value={
              pet.has_microchip === "yes"
                ? formatDigits(pet.microchip_number)
                : "No microchip"
            }
          />
          {pet.has_microchip === "yes" && (
            <Row
              label="Microchip implant date"
              value={
                pet.microchip_implant_date
                  ? dayjs(pet.microchip_implant_date).format("MMMM D, YYYY")
                  : "Not provided"
              }
            />
          )}
          <Row
            label="Medical conditions"
            value={
              pet.medical_conditions === "yes"
                ? show(pet.medical_conditions_details)
                : pet.medical_conditions === "no"
                  ? "None"
                  : DASH
            }
          />
          <Row
            label="Behavioral tendencies"
            value={
              pet.behavioral_tendencies === "yes"
                ? show(pet.behavioral_tendencies_details)
                : pet.behavioral_tendencies === "no"
                  ? "None"
                  : DASH
            }
          />
          <FileRow label="Photo" file={pet.pet_photo} large />
        </Section>
      ))}

      <Section title="Documents" onEdit={() => onEdit(4)}>
        <FileRow label="Owner's passport" file={documents.passport} />
        {pets.map((pet, index) => {
          const name = pet.pet_name || `Pet ${index + 1}`;
          return (
            <div key={index} className="flex flex-col gap-2">
              <FileListRow
                label={`${name}: Vet records`}
                files={pet.vet_records}
              />
              <FileRow
                label={`${name}: Titer result`}
                file={pet.titer_result}
              />
              <FileRow
                label={`${name}: Microchip certificate`}
                file={pet.microchip_certificate}
              />
              <FileRow
                label={`${name}: Other document`}
                file={pet.other_document}
              />
            </div>
          );
        })}
      </Section>

      <Section title="How you found us" onEdit={() => onEdit(4)}>
        <Row
          label="Source"
          value={
            referral.sources.length
              ? referral.sources
                  .map((s) => labelFor(referralOptions, s))
                  .join(", ")
              : DASH
          }
        />
        {referral.sources.includes("personal") && (
          <Row label="Referred by" value={show(referral.personal_name)} />
        )}
        {referral.sources.includes("social") && (
          <Row
            label="Platform"
            value={
              referral.social_platform
                ? labelFor(platformOptions, referral.social_platform)
                : DASH
            }
          />
        )}
        {referral.sources.includes("vet") && (
          <Row label="Veterinary clinic" value={show(referral.vet_clinic)} />
        )}
        {referral.sources.includes("other") && (
          <Row label="Other" value={show(referral.other)} />
        )}
        <Row label="Note" value={show(referral.note)} />
      </Section>
    </div>
  );
};

export default ReviewStep;
