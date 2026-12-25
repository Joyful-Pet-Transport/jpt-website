"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import IntakeForm from "@/features/intake-form/IntakeForm";
import ThankYouStep from "@/features/intake-form/steps/ThankYouStep";
import BodyText from "@/components/elements/text/BodyText";
import FloatingCard from "@/features/intake-form/components/FloatingCard";
import Message from "@/features/intake-form/feedback/Message";

function FormContent() {
  const { token } = useParams<{ token: string }>();
  const form = useQuery(api.intake.forms.getByToken, { token });

  if (form === undefined) return <Message text="Loading..." />;
  if (form === null) return <Message text="This link is not valid." />;
  if (form.expired)
    return (
      <FloatingCard>
        <BodyText className="text-center">
          This link has expired. Please ask the Joyful Pet Transport team for a
          new one.
        </BodyText>
      </FloatingCard>
    );
  if (form.status !== "sent")
    return (
      <FloatingCard>
        <ThankYouStep />
      </FloatingCard>
    );

  return <IntakeForm token={token} />;
}

export default function FormPage() {
  return (
    <Suspense fallback={<Message text="Loading..." />}>
      <FormContent />
    </Suspense>
  );
}
