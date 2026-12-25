"use client";

import DynamicButton from "@/components/elements/button/DynamicButton";

type FormButtonsProps = {
  step: number;
  setStep: (s: number) => void;
  onSubmit: () => void;
  loading: boolean;
  maxSteps: number;
  nextLabel?: string;
};

export default function FormButtons({
  step,
  setStep,
  onSubmit,
  loading,
  maxSteps,
  nextLabel,
}: FormButtonsProps) {
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <DynamicButton
        type="outline"
        size="medium"
        disabled={step <= 1}
        onPress={() => setStep(step - 1)}
      >
        Back
      </DynamicButton>
      <DynamicButton
        size="medium"
        disabled={loading}
        onPress={() => (step === maxSteps ? onSubmit() : setStep(step + 1))}
      >
        {step === maxSteps
          ? loading
            ? "Submitting"
            : "Submit"
          : (nextLabel ?? "Next")}
      </DynamicButton>
    </div>
  );
}
