import { FC } from "react";
import BodyText from "@/components/elements/text/BodyText";

type ProgressBarProps = {
  current: number; // 1 for the first step
  labels: string[];
};

const ProgressBar: FC<ProgressBarProps> = ({ current, labels }) => {
  const total = labels.length;
  const percent = (current / total) * 100;

  return (
    <div className="mb-6">
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <BodyText weight="semibold">{labels[current - 1]}</BodyText>
        <BodyText size="small" textColor="text-gray-600">
          Step {current} of {total}
        </BodyText>
      </div>
      <div
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-2 w-full overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-blue-500 via-yellow-200 to-orange-500 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
