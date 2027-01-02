"use client";

import WhiteCard from "@/components/card/WhiteCard";
import BodyText from "@/components/elements/text/BodyText";
import DashboardHeading from "@/components/elements/text/DashboardHeading";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { useParams } from "next/navigation";

const SubmissionDetailContent = () => {
  const params = useParams<{ id: string }>();
  const submission = useQuery(api.intake.staff.getSubmission, {
    id: params.id as Id<"intake_forms">,
  });

  return (
    <DashboardHeading title="Submission">
      <WhiteCard>
        {submission === undefined ? (
          <BodyText size="small" className="text-slate-500">
            Loading...
          </BodyText>
        ) : (
          <pre className="text-xs whitespace-pre-wrap wrap-break-word">
            {JSON.stringify(submission, null, 2)}
          </pre>
        )}
      </WhiteCard>
    </DashboardHeading>
  );
};

export default SubmissionDetailContent;
