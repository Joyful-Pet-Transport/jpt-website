"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import PageWrapperContainer from "@/components/containers/PageWrapperContainer";
import BoxedContainer from "@/components/containers/BoxedContainer";
import Heading from "@/components/elements/text/Heading";
import BodyText from "@/components/elements/text/BodyText";
import DynamicButton from "@/components/elements/button/DynamicButton";

const ThankYouPage = () => {
  const router = useRouter();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    document.cookie = "form_submitted=; path=/; max-age=0";
  }, []);

  return (
    <PageWrapperContainer>
      <BoxedContainer>
        <div className="flex flex-col items-center gap-6 py-16 text-center">
          <Heading font="fredoka" className="uppercase">
            Thank You!
          </Heading>
          <BodyText>
            Your message has been sent. Our team will get back to you shortly.
          </BodyText>
          <DynamicButton onPress={() => router.push("/")}>
            BACK TO HOME
          </DynamicButton>
        </div>
      </BoxedContainer>
    </PageWrapperContainer>
  );
};

export default ThankYouPage;
