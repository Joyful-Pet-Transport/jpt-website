import { internalMutation, mutation, query } from "../_generated/server";
import { Infer, v } from "convex/values";
import { validateSubmission } from "./validate";

const address = v.object({
    country: v.string(),
    street: v.string(),
    street2: v.optional(v.string()),
    barangay: v.optional(v.string()),
    city: v.string(),
    province_or_state: v.optional(v.string()),
    region: v.optional(v.string()),
    postal_code: v.string(),
})

const file = v.id("_storage");

const destinationAddress = v.object({
    street: v.string(),
    street2: v.optional(v.string()),
    barangay: v.optional(v.string()),
    city: v.string(),
    province_or_state: v.optional(v.string()),
    region: v.optional(v.string()),
    postal_code: v.string(),
})

const yesNo = v.union(v.literal("yes"), v.literal("no"));

const pet = v.object({
    pet_name: v.string(),
    pet_species: v.union(v.literal("feline"), v.literal("canine")),
    breed: v.string(),
    color: v.string(),
    sex: v.union(
      v.literal("male_intact"),
      v.literal("male_neutered"),
      v.literal("female_intact"),
      v.literal("female_spayed"),
  ),
    date_of_birth: v.string(),
    weight_kg: v.string(),
    has_microchip: yesNo,
    microchip_number: v.string(),
    microchip_implant_date: v.string(),
    medical_conditions: yesNo,
    medical_conditions_details: v.string(),
    behavioral_tendencies: yesNo,
    behavioral_tendencies_details: v.string(),
    pet_photo: file,
    vet_records: v.array(file),
    titer_result: v.optional(file),
    microchip_certificate: v.optional(file),
    other_document: v.optional(file),
})

const submission = v.object({
  owner: v.object({
      owner_name: v.string(),
      email_address: v.string(),
      origin_contact_country: v.string(),
      origin_contact_number: v.string(),
      origin_address: address,
  }),
  travel: v.object({
      flight_booked: yesNo,
      flight_date: v.string(),
      estimated_travel_date: v.string(),
      flight_ticket: v.optional(file),
      destination_contact_country: v.string(),
      destination_contact_number: v.string(),
      destination_address: destinationAddress,
      destination_country: v.string(),
  }),
  documents: v.object({
      passport: v.optional(file),
  }),
  referral: v.object({
      sources: v.array(
          v.union(
              v.literal("personal"),
              v.literal("social"),
              v.literal("vet"),
              v.literal("other"),
          ),
      ),
      personal_name: v.string(),
      social_platform: v.string(),
      vet_clinic: v.string(),
      other: v.string(),
      note: v.string(),
  }),
  pets: v.array(pet),
})

export type Submission = Infer<typeof submission>;


export const createLink = internalMutation({
    args: {
      form_type: v.union(v.literal("export"), v.literal("import"), v.literal("titer")),
    },
    handler: async (ctx, args) => {
      const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
      const now = Date.now();
      await ctx.db.insert("intake_forms", {
        token,
        form_type: args.form_type,
        status: "sent",
        sent_at: now,
        expires_at: now + 14 * 24 * 60 * 60 * 1000,
      });
      return token;
    },
  });


  export const getByToken = query({
    args: { token: v.string() },
    handler: async (ctx, args) => {
      const form = await ctx.db
        .query("intake_forms")
        .withIndex("by_token", (q) => q.eq("token", args.token))
        .unique();
      if (!form) return null;
      return {
        form_type: form.form_type,
        status: form.status,
        expired: Date.now() > form.expires_at,
      };
    },
  });

  export const submit = mutation({
    args: {
      token: v.string(),
      consent_agreed: v.boolean(),
      ...submission.fields,
    },
    handler: async (ctx, args) => {
      const form = await ctx.db
        .query("intake_forms")
        .withIndex("by_token", (q) => q.eq("token", args.token))
        .unique();
      if (!form) throw new Error("Invalid link");
      if (Date.now() > form.expires_at) throw new Error("Link expired");
      if (form.status !== "sent") throw new Error("Already submitted");
      if (!args.consent_agreed) throw new Error("Consent required");

      await validateSubmission(ctx, args);

      await ctx.db.patch(form._id, {
        status: "submitted",
        submitted_at: Date.now(),
        answers: {
            consent: { agreed_at: Date.now() },
            owner: args.owner,
            travel: args.travel,
            documents: args.documents,
            referral: args.referral,
            pets: args.pets,
        },
      });
    },
  });
  export const generateUploadUrl = mutation({
    args: { token: v.string() },
    handler: async (ctx, args) => {
      const form = await ctx.db
        .query("intake_forms")
        .withIndex("by_token", (q) => q.eq("token", args.token))
        .unique();
      if (!form) throw new Error("Invalid link");
      if (Date.now() > form.expires_at) throw new Error("Link expired");
      if (form.status !== "sent") throw new Error("Form already submitted");
      return await ctx.storage.generateUploadUrl();
    },
  });