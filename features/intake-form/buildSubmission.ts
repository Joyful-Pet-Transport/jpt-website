import type { Id } from "@/convex/_generated/dataModel";
import type { IntakeFormValues } from "./schema";
import { formatPhone } from "./lib/dialCodes";

export type UploadFn = (file: File) => Promise<Id<"_storage">>;

type YesNo = "yes" | "no";
type Sex = "male_intact" | "male_neutered" | "female_intact" | "female_spayed";
type Source = "personal" | "social" | "vet" | "other";

export async function buildSubmission(
  values: IntakeFormValues,
  upload: UploadFn,
) {
  const { owner, travel, documents, referral } = values;

  // Upload a file if there is one, otherwise leave the field out
  const uploadOptional = async (file: File | null | undefined) =>
    file ? upload(file) : undefined;

  const flightBooked = travel.flight_booked === "yes";

  const [flightTicket, passport] = await Promise.all([
    flightBooked ? uploadOptional(travel.flight_ticket) : undefined,
    uploadOptional(documents.passport),
  ]);

  const pets = await Promise.all(
    values.pets.map(async (pet) => {
      if (!pet.pet_photo) throw new Error("Pet photo is missing");
      const hasChip = pet.has_microchip === "yes";

      const [petPhoto, vetRecords, titerResult, microchipCertificate, other] =
        await Promise.all([
          upload(pet.pet_photo),
          Promise.all(pet.vet_records.map((file) => upload(file))),
          uploadOptional(pet.titer_result),
          hasChip ? uploadOptional(pet.microchip_certificate) : undefined,
          uploadOptional(pet.other_document),
        ]);

      return {
        pet_name: pet.pet_name,
        pet_species: pet.pet_species as "feline" | "canine",
        breed: pet.breed,
        color: pet.color,
        sex: pet.sex as Sex,
        date_of_birth: pet.date_of_birth,
        weight_kg: pet.weight_kg,
        has_microchip: pet.has_microchip as YesNo,
        microchip_number: hasChip ? pet.microchip_number : "",
        microchip_implant_date: hasChip ? pet.microchip_implant_date : "",
        medical_conditions: pet.medical_conditions as YesNo,
        medical_conditions_details:
          pet.medical_conditions === "yes" ? pet.medical_conditions_details : "",
        behavioral_tendencies: pet.behavioral_tendencies as YesNo,
        behavioral_tendencies_details:
          pet.behavioral_tendencies === "yes"
            ? pet.behavioral_tendencies_details
            : "",
        pet_photo: petPhoto,
        vet_records: vetRecords,
        titer_result: titerResult,
        microchip_certificate: microchipCertificate,
        other_document: other,
      };
    }),
  );

  return {
    owner: {
      ...owner,
      origin_contact_number: formatPhone(
        owner.origin_contact_country,
        owner.origin_contact_number,
      ),
    },
    travel: {
      flight_booked: travel.flight_booked as YesNo,
      flight_date: flightBooked ? (travel.flight_date ?? "") : "",
      estimated_travel_date: flightBooked
        ? ""
        : (travel.estimated_travel_date ?? ""),
      flight_ticket: flightTicket,
      destination_contact_country: travel.destination_contact_country,
      destination_contact_number: formatPhone(
        travel.destination_contact_country,
        travel.destination_contact_number,
      ),
      destination_address: travel.destination_address,
      destination_country: travel.destination_country,
    },
    documents: { passport },
    referral: {
      ...referral,
      sources: referral.sources as Source[],
    },
    pets,
  };
}