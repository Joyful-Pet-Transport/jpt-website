import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import type { Submission } from "./forms";

const MAX_PETS = 10;
const MAX_VET_RECORDS = 10;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TEXT = 2000;

const PHOTO_TYPES = ["image/jpeg", "image/png"];
const DOCUMENT_TYPES = [
  ...PHOTO_TYPES,
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function fail(message: string): never {
  throw new Error(`Invalid submission: ${message}`);
}

// Dates are YYYY-MM-DD. We allow one day either side because of time zones.
function dayFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

// No answer may be an enormous piece of text
function checkLengths(value: unknown) {
  if (typeof value === "string") {
    if (value.length > MAX_TEXT) fail("a text answer is too long");
  } else if (Array.isArray(value)) {
    value.forEach(checkLengths);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(checkLengths);
  }
}

type AddressToCheck = {
  street: string;
  city: string;
  postal_code: string;
  province_or_state?: string;
  region?: string;
  barangay?: string;
};

function checkAddress(who: string, address: AddressToCheck, country: string) {
  if (!country) fail(`${who} country is missing`);
  if (!address.street.trim()) fail(`${who} street is missing`);
  if (!address.city.trim()) fail(`${who} city is missing`);
  if (!address.postal_code.trim()) fail(`${who} postal code is missing`);
  if (!address.province_or_state?.trim()) fail(`${who} province or state is missing`);
  if (country === "PH") {
    if (!address.region?.trim()) fail(`${who} region is missing`);
    if (!address.barangay?.trim()) fail(`${who} barangay is missing`);
  }
}

function validateAnswers(data: Submission) {
  const { owner, travel, referral, pets } = data;
  const phonePattern = /^\+\d{1,4} \d{5,15}$/;

  // Owner
  if (!owner.owner_name.trim()) fail("owner name is missing");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email_address)) {
    fail("email address is not valid");
  }
  if (!phonePattern.test(owner.origin_contact_number)) {
    fail("owner phone number is not valid");
  }
  checkAddress("owner", owner.origin_address, owner.origin_address.country);

  // Travel
  if (travel.flight_booked === "yes") {
    if (!DATE_PATTERN.test(travel.flight_date)) fail("flight date is missing");
    if (travel.flight_date < dayFromNow(-1)) fail("flight date is in the past");
  } else if (!travel.estimated_travel_date.trim()) {
    fail("estimated travel date is missing");
  }
  if (!phonePattern.test(travel.destination_contact_number)) {
    fail("destination phone number is not valid");
  }
  checkAddress("destination", travel.destination_address, travel.destination_country);

  // How they found us
  const { sources } = referral;
  if (sources.length === 0) fail("how you found us is missing");
  const need = (applies: boolean, value: string, label: string) => {
    if (applies && !value.trim()) fail(`${label} is missing`);
  };
  need(sources.includes("personal"), referral.personal_name, "referrer name");
  need(sources.includes("social"), referral.social_platform, "social platform");
  need(sources.includes("vet"), referral.vet_clinic, "vet clinic");
  need(sources.includes("other"), referral.other, "how you found us");

  // Pets
  if (pets.length < 1 || pets.length > MAX_PETS) {
    fail(`there must be between 1 and ${MAX_PETS} pets`);
  }
  const latest = dayFromNow(1);

  pets.forEach((pet, index) => {
    const who = `pet ${index + 1}`;
    if (!pet.pet_name.trim()) fail(`${who} name is missing`);
    if (!pet.breed.trim()) fail(`${who} breed is missing`);
    if (!pet.color.trim()) fail(`${who} color is missing`);

    if (!DATE_PATTERN.test(pet.date_of_birth) || pet.date_of_birth > latest) {
      fail(`${who} date of birth is not valid`);
    }

    const weight = Number(pet.weight_kg);
    if (!Number.isFinite(weight) || weight <= 0) {
      fail(`${who} weight is not valid`);
    }

    if (pet.has_microchip === "yes") {
      if (!/^\d{15}$/.test(pet.microchip_number)) {
        fail(`${who} microchip number must be 15 digits`);
      }
      const implant = pet.microchip_implant_date;
      if (implant !== "") {
        if (!DATE_PATTERN.test(implant) || implant > latest) {
          fail(`${who} implant date is not valid`);
        }
        if (implant < pet.date_of_birth) {
          fail(`${who} implant date is before the date of birth`);
        }
      }
    }

    if (pet.medical_conditions === "yes" && !pet.medical_conditions_details.trim()) {
      fail(`${who} medical conditions need a description`);
    }
    if (
      pet.behavioral_tendencies === "yes" &&
      !pet.behavioral_tendencies_details.trim()
    ) {
      fail(`${who} behavior needs a description`);
    }

    if (pet.vet_records.length > MAX_VET_RECORDS) {
      fail(`${who} has too many vet record files`);
    }
  });
}

// Look at every uploaded file: it must exist, be small enough and be an allowed type
async function validateFiles(ctx: MutationCtx, data: Submission) {
  type Check = { id: Id<"_storage">; label: string; allowed: string[] };
  const checks: Check[] = [];

  const add = (
    id: Id<"_storage"> | undefined,
    label: string,
    allowed: string[],
  ) => {
    if (id) checks.push({ id, label, allowed });
  };

  add(data.travel.flight_ticket, "flight ticket", DOCUMENT_TYPES);
  add(data.documents.passport, "passport", DOCUMENT_TYPES);

  data.pets.forEach((pet, index) => {
    const who = `pet ${index + 1}`;
    add(pet.pet_photo, `${who} photo`, PHOTO_TYPES);
    pet.vet_records.forEach((id) =>
      add(id, `${who} vet record`, DOCUMENT_TYPES),
    );
    add(pet.titer_result, `${who} titer result`, DOCUMENT_TYPES);
    add(pet.microchip_certificate, `${who} microchip certificate`, DOCUMENT_TYPES);
    add(pet.other_document, `${who} other document`, DOCUMENT_TYPES);
  });

  for (const check of checks) {
    const file = await ctx.db.system.get(check.id);
    if (!file) fail(`${check.label} was not uploaded`);
    if (file.size > MAX_FILE_BYTES) fail(`${check.label} is too big`);
    if (!file.contentType || !check.allowed.includes(file.contentType)) {
      fail(`${check.label} is not an allowed file type`);
    }
  }
}

export async function validateSubmission(ctx: MutationCtx, data: Submission) {
  checkLengths(data);
  validateAnswers(data);
  await validateFiles(ctx, data);
}