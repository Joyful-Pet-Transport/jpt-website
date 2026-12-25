"use client";

import DynamicButton from "@/components/elements/button/DynamicButton";
import BodyText from "@/components/elements/text/BodyText";
import Heading from "@/components/elements/text/Heading";

export default function ConsentStep({ onNext }: { onNext: () => void }) {
  return (
    <div>
      <Heading size="normal">Before we start</Heading>
      <BodyText size="base" className="mt-2">
        Joyful Pet Transport collects your and your pet&apos;s details only to
        prepare your pet&apos;s travel documents and arrange the trip. Only
        authorized JPT staff can see them.
      </BodyText>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onNext();
        }}
        className="mt-4 space-y-4"
      >
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" required className="mt-1" />
          <span>
            I agree to the collection and use of my information as described
            above.{" "}
            <a href="#" className="text-blue-600 underline">
              Read the full Privacy Policy
            </a>
          </span>
        </label>
        <div className="mt-6 flex justify-center items-center">
          <DynamicButton htmlType="submit" className="w-full">
            Continue
          </DynamicButton>
        </div>
      </form>
    </div>
  );
}
