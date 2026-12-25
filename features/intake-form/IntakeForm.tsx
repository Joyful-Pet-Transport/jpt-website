"use client";

import { useEffect, useState } from "react";
import { FieldPath, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ConsentStep from "./steps/ConsentStep";
import OwnerStep from "./steps/OwnerStep";
import { emptyPet, IntakeFormSchema, IntakeFormValues } from "./schema";
import TravelStep from "./steps/TravelStep";
import PetsStep from "./steps/PetsStep";
import DocumentsStep from "./steps/DocumentsStep";
import ReviewStep from "./steps/ReviewStep";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { buildSubmission } from "./buildSubmission";
import { Id } from "@/convex/_generated/dataModel";
import BodyText from "@/components/elements/text/BodyText";
import { scrollToFirstError } from "./lib/scrollToError";
import { uploadFile } from "./lib/uploadFile";
import FloatingCard from "./components/FloatingCard";
import ProgressBar from "./components/ProgressBar";
import FormButtons from "./components/Buttons";

const MAX_STEPS = 5;
const STEP_LABELS = [
  "Owner details",
  "Travel details",
  "Pet details",
  "Documents",
  "Review",
];

const stepFields: Record<number, FieldPath<IntakeFormValues>[]> = {
  1: [
    "owner.owner_name",
    "owner.email_address",
    "owner.origin_contact_country",
    "owner.origin_contact_number",
    "owner.origin_address.street",
    "owner.origin_address.barangay",
    "owner.origin_address.city",
    "owner.origin_address.province_or_state",
    "owner.origin_address.region",
    "owner.origin_address.postal_code",
    "owner.origin_address.country",
  ],
  2: [
    "travel.flight_booked",
    "travel.flight_date",
    "travel.estimated_travel_date",
    "travel.flight_ticket",
    "travel.destination_contact_country",
    "travel.destination_contact_number",
    "travel.destination_address.street",
    "travel.destination_address.street2",
    "travel.destination_address.barangay",
    "travel.destination_address.city",
    "travel.destination_address.province_or_state",
    "travel.destination_address.region",
    "travel.destination_address.postal_code",
    "travel.destination_country",
  ],
  3: ["pets"],
  4: [
    "documents.passport",
    "pets",
    "referral.sources",
    "referral.personal_name",
    "referral.social_platform",
    "referral.vet_clinic",
    "referral.other",
    "referral.note",
  ],
};

export default function IntakeForm({ token }: { token: string }) {
  const [step, setCurrentStep] = useState(0);
  const [returnToReview, setReturnToReview] = useState(false);
  const [petCountAtEdit, setPetCountAtEdit] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const form = useForm<IntakeFormValues>({
    resolver: zodResolver(IntakeFormSchema),
    mode: "onBlur",
    defaultValues: {
      owner: {
        owner_name: "",
        email_address: "",
        origin_contact_country: "PH",
        origin_contact_number: "",
        origin_address: {
          street: "",
          barangay: "",
          city: "",
          province_or_state: "",
          region: "",
          postal_code: "",
          country: "PH",
        },
      },
      travel: {
        flight_booked: "",
        flight_date: "",
        estimated_travel_date: "",
        flight_ticket: null,
        destination_contact_country: "",
        destination_contact_number: "",
        destination_address: {
          street: "",
          street2: "",
          barangay: "",
          city: "",
          province_or_state: "",
          region: "",
          postal_code: "",
        },
        destination_country: "",
      },
      pets: [emptyPet],
      documents: { passport: null },
      referral: {
        sources: [],
        personal_name: "",
        social_platform: "",
        vet_clinic: "",
        other: "",
        note: "",
      },
    },
  });

  const generateUploadUrl = useMutation(api.intake.forms.generateUploadUrl);
  const submitForm = useMutation(api.intake.forms.submit);

  async function handleFinalSubmit() {
    setSubmitting(true);
    setSubmitError("");
    try {
      // Check every page again; if one has a problem, go there
      for (const s of [1, 2, 3, 4]) {
        const ok = await form.trigger(stepFields[s]);
        if (!ok) {
          setCurrentStep(s);
          scrollToFirstError();
          return;
        }
      }

      const uploadAndGetId = async (file: File) => {
        const uploadUrl = await generateUploadUrl({ token });
        return (await uploadFile(uploadUrl, file)) as Id<"_storage">;
      };

      const payload = await buildSubmission(form.getValues(), uploadAndGetId);
      await submitForm({ token, consent_agreed: true, ...payload });
    } catch (error) {
      console.error(error);
      setSubmitError(
        "Something went wrong while sending your form. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const pets = useWatch({ control: form.control, name: "pets" });
  const addedPet = returnToReview && (pets?.length ?? 0) > petCountAtEdit;

  const { watch, trigger, getFieldState } = form;

  // Once a field shows an error, re-check it while the person types,
  // so the message goes away as soon as the answer is right
  useEffect(() => {
    const subscription = watch((_values, { name, type }) => {
      if (name && type === "change" && getFieldState(name).error) {
        trigger(name);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, trigger, getFieldState]);

  async function setStep(nextStep: number) {
    if (nextStep > step) {
      const fields = stepFields[step];
      if (fields) {
        const ok = await form.trigger(fields);
        if (!ok) {
          scrollToFirstError();
          return;
        }
      }
    }
    const target =
      returnToReview && !addedPet && nextStep > step ? MAX_STEPS : nextStep;
    if (target === MAX_STEPS || nextStep < step || addedPet)
      setReturnToReview(false);

    if (nextStep > step) {
      const upcoming = stepFields[nextStep];
      if (upcoming) form.clearErrors(upcoming);
    }
    setCurrentStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editFromReview(targetStep: number) {
    setPetCountAtEdit(form.getValues("pets").length);
    setReturnToReview(true);
    setCurrentStep(targetStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (step === 0) {
    return (
      <FloatingCard>
        <ConsentStep onNext={() => setStep(1)} />
      </FloatingCard>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6 text-gray-900 md:py-10">
      <main className="mx-auto max-w-3xl rounded-2xl bg-white p-5 shadow-xl md:p-8">
        {step >= 1 && <ProgressBar current={step} labels={STEP_LABELS} />}
        {step === 1 && <OwnerStep control={form.control} />}
        {step === 2 && <TravelStep control={form.control} />}
        {step === 3 && <PetsStep control={form.control} />}
        {step === 4 && <DocumentsStep control={form.control} />}
        {step === 5 && (
          <ReviewStep control={form.control} onEdit={editFromReview} />
        )}
        {step >= 1 && (
          <div className="mt-6">
            {submitError && (
              <div className="mt-4">
                <BodyText textColor="text-red-500">{submitError}</BodyText>
              </div>
            )}
            <FormButtons
              step={step}
              setStep={setStep}
              onSubmit={handleFinalSubmit}
              loading={submitting}
              maxSteps={MAX_STEPS}
              nextLabel={
                returnToReview && !addedPet
                  ? "Save and return to review"
                  : undefined
              }
            />
          </div>
        )}
      </main>
    </div>
  );
}
