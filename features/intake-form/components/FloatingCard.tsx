import { FC, ReactNode } from "react";

const FloatingCard: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4 text-gray-900">
    <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl md:p-10">
      {children}
    </div>
  </div>
);

export default FloatingCard;
