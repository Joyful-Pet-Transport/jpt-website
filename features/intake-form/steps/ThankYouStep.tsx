"use client";

import { useEffect, useState } from "react";
import BodyText from "@/components/elements/text/BodyText";
import Heading from "@/components/elements/text/Heading";

const WEBSITE_URL = "https://joyfulpettransport.com";
const SECONDS = 8;

const ThankYouStep = () => {
  const [secondsLeft, setSecondsLeft] = useState(SECONDS);

  // Count down once per second
  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // When the countdown reaches 0, go to the website
  useEffect(() => {
    if (secondsLeft <= 0) window.location.assign(WEBSITE_URL);
  }, [secondsLeft]);

  const shown = Math.max(secondsLeft, 0);

  return (
    <div className="flex flex-col gap-3 text-center">
      <Heading size="large">Thank you!</Heading>
      <BodyText>
        We received your details. Our team will review them and get in touch if
        we need anything else.
      </BodyText>
      <BodyText size="small" textColor="text-gray-600">
        Taking you back to our website in {shown} second{shown === 1 ? "" : "s"}
        ...{" "}
        <a href={WEBSITE_URL} className="text-blue-600 underline">
          Go now
        </a>
      </BodyText>
    </div>
  );
};

export default ThankYouStep;
