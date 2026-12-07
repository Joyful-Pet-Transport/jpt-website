import type { Metadata } from "next";
import { FC, PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false, follow: false },
};

const ThankYouLayout: FC<PropsWithChildren> = ({ children }) => {
  return <>{children}</>;
};

export default ThankYouLayout;
