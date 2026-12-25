import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Client Information Form | Joyful Pet Transport",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function FormLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
