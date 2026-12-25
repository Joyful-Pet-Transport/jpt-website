import dayjs from "dayjs";
import { z } from "zod";

const documentTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const optionalDocument = z
  .instanceof(File)
  .nullable()
  .refine(
    (f) =>
      f === null || documentTypes.includes(f.type),
    "The file must be a PDF, Word (.docx), JPG or PNG",
  );

  const documentFile = z
  .instanceof(File)
  .refine(
    (f) => documentTypes.includes(f.type),
    "Each file must be a PDF, Word (.docx), JPG or PNG",
  );

const petSchema = z
  .object({
    pet_name: z.string().min(1, "Please enter your pet's name"),
    pet_species: z.string().min(1, "Please choose cat or dog"),
    breed: z.string().min(1, "Please enter the breed"),
    color: z.string().min(1, "Please describe the color or markings"),
    sex: z.string().min(1, "Please select the sex"),
    date_of_birth: z
    .string()
    .min(1, "Please select your pet's date of birth")
    .refine(
      (v) => v <= dayjs().format("YYYY-MM-DD"),
      "The date of birth can't be in the future",
    ),
    weight_kg: z
      .string()
      .min(1, "Please enter the weight")
      .refine((v) => Number(v) > 0, "Please enter a valid weight"),
    has_microchip: z.string().min(1, "Please choose Yes or No"),
    microchip_number: z.string(),
    microchip_implant_date: z.string(),
    medical_conditions: z.string().min(1, "Please choose Yes or No"),
    medical_conditions_details: z.string(),
    behavioral_tendencies: z.string().min(1, "Please choose Yes or No"),
    behavioral_tendencies_details: z.string(),
    pet_photo: z
    .instanceof(File)
    .nullable()
    .refine((f): boolean => f !== null, "Please add a photo of your pet")
    .refine(
      (f) => f === null || ["image/jpeg", "image/png"].includes(f.type),
      "The photo must be a JPG or PNG",
    ),
    vet_records: z
    .array(documentFile)
    .max(10, "You can add up to 10 vet record files"),
    titer_result: optionalDocument,
    microchip_certificate: optionalDocument,
    other_document: optionalDocument,
  })
  .superRefine((pet, ctx) => {
    const today = dayjs().format("YYYY-MM-DD");

    if (pet.has_microchip === "yes") {
      if (pet.microchip_implant_date !== "") {
        if (pet.microchip_implant_date > today) {
          ctx.addIssue({
            code: "custom",
            path: ["microchip_implant_date"],
            message: "The implant date can't be in the future",
          });
        } else if (
          pet.date_of_birth &&
          pet.microchip_implant_date < pet.date_of_birth
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["microchip_implant_date"],
            message: "The implant date can't be before the date of birth",
          });
        }
      }    }
    if (
      pet.medical_conditions === "yes" &&
      pet.medical_conditions_details.trim() === ""
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["medical_conditions_details"],
        message: "Please describe the medical conditions",
      });
    }
    if (
      pet.behavioral_tendencies === "yes" &&
      pet.behavioral_tendencies_details.trim() === ""
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["behavioral_tendencies_details"],
        message: "Please describe the behavior",
      });
    }
  });

  type AddressToCheck = {
    region: string;
    province_or_state: string;
    city: string;
    barangay: string;
    postal_code: string;
  };
  
  // What is required depends on the country
  function checkAddress(
    address: AddressToCheck,
    country: string,
    ctx: z.RefinementCtx,
    path: string[],
  ) {
    const need = (value: string, field: string, message: string) => {
      if (value.trim() === "") {
        ctx.addIssue({ code: "custom", path: [...path, field], message });
      }
    };
  
    if (country === "PH") {
      need(address.region, "region", "Please select the region");
      need(address.province_or_state, "province_or_state", "Please select the province");
      need(address.city, "city", "Please select the city or municipality");
      need(address.barangay, "barangay", "Please select the barangay");
      need(address.postal_code, "postal_code", "Please enter the postal code");
    } else if (country === "US") {
      need(address.city, "city", "Please enter the city");
      need(address.province_or_state, "province_or_state", "Please select the state");
      need(address.postal_code, "postal_code", "Please enter the ZIP code");
    } else {
      need(address.city, "city", "Please enter the city");
      need(address.province_or_state, "province_or_state", "Please enter the province or state");
      need(address.postal_code, "postal_code", "Please enter the postal code");
    }
  }  
export const IntakeFormSchema = z.object({
  owner: z.object({
    owner_name: z.string().min(1, "Please enter the owner's name"),
    email_address: z.email("Please enter a valid email address"),
    origin_contact_country: z.string().min(1, "Please select a country code"),
    origin_contact_number: z
      .string()
      .min(6, "Please enter a valid phone number")
      .max(15, "Phone number is too long"),
      origin_address: z.object({
        street: z.string().min(1, "Please enter the street address"),
        region: z.string(),
        province_or_state: z.string(),
        city: z.string(),
        barangay: z.string(),
        postal_code: z.string(),
        country: z.string().min(1, "Please select a country"),
      }),
  })
  .superRefine((owner, ctx) => {
    checkAddress(owner.origin_address, owner.origin_address.country, ctx, [
      "origin_address",
    ]);
  }),
  travel: z
  .object({
    flight_booked: z.string().min(1, "Please choose Yes or No"),
    flight_date: z.string().optional(),
    estimated_travel_date: z.string().optional(),
    flight_ticket: z.instanceof(File).nullable().optional(),
    destination_contact_country: z.string().min(1, "Please select a country code"),
    destination_contact_number: z
      .string()
      .min(6, "Please enter a valid phone number")
      .max(15, "Phone number is too long"),
      destination_address: z.object({
        street: z.string().min(1, "Please enter the street address"),
        street2: z.string().optional(),
        region: z.string(),
        province_or_state: z.string(),
        city: z.string(),
        barangay: z.string(),
        postal_code: z.string(),
      }),
    destination_country: z.string().min(1, "Please select a country"),
  })
  .superRefine((travel, ctx) => {
    checkAddress(travel.destination_address, travel.destination_country, ctx, [
      "destination_address",
    ]);
    if (travel.flight_booked === "yes") {
      if (!travel.flight_date) {
        ctx.addIssue({
          code: "custom",
          path: ["flight_date"],
          message: "Please select your flight date",
        });
      } else if (travel.flight_date < dayjs().format("YYYY-MM-DD")) {
        ctx.addIssue({
          code: "custom",
          path: ["flight_date"],
          message: "Please choose a date that is today or later",
        });
      }
    }
    if (travel.flight_booked === "no" && !travel.estimated_travel_date?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["estimated_travel_date"],
        message: "Please enter your estimated travel date",
      });
    }
  }),
  pets: z.array(petSchema).min(1, "Please add at least one pet"),
  documents: z.object({
    passport: optionalDocument,
  }),
  referral: z.object({
    sources: z.array(z.string()).min(1, "Please select at least one option"),
    personal_name: z.string(),
    social_platform: z.string(),
    vet_clinic: z.string(),
    other: z.string(),
    note: z.string(),
  })  }).superRefine((data, ctx) => {
    const { sources, personal_name, social_platform, vet_clinic, other } =
      data.referral;

    const need = (
      applies: boolean,
      value: string,
      field: string,
      message: string,
    ) => {
      if (applies && value.trim() === "") {
        ctx.addIssue({ code: "custom", path: ["referral", field], message });
      }
    };

    need(
      sources.includes("personal"),
      personal_name,
      "personal_name",
      "Please enter the name of the person who referred you",
    );
    need(
      sources.includes("social"),
      social_platform,
      "social_platform",
      "Please select the platform",
    );
    need(
      sources.includes("vet"),
      vet_clinic,
      "vet_clinic",
      "Please enter the name of the veterinary clinic",
    );
    need(
      sources.includes("other"),
      other,
      "other",
      "Please tell us how you found us",
    );
  });


export type IntakeFormValues = z.infer<typeof IntakeFormSchema>;

export const emptyPet: IntakeFormValues["pets"][number] = {
  pet_name: "",
  pet_species: "",
  breed: "",
  color: "",
  sex: "",
  date_of_birth: "",
  weight_kg: "",
  has_microchip: "",
  microchip_number: "",
  microchip_implant_date: "",
  medical_conditions: "",
  medical_conditions_details: "",
  behavioral_tendencies: "",
  behavioral_tendencies_details: "",
  pet_photo: null,
  vet_records: [],
  titer_result: null,
  microchip_certificate: null,
  other_document: null,
};