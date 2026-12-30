import type { ProcessItem } from "@/content/process";
import { ProgressSegment } from "../../ui/ProgressSegment";

export function ProcessProgress({
  steps,
  active,
  label,
  onSelect,
}: {
  steps: ProcessItem[];
  active: number;
  label: string;
  onSelect: (i: number) => void;
}) {
  return (
    <div className="process-progress" role="group" aria-label={label}>
      {steps.map((step, i) => (
        <ProgressSegment key={step.id} label={step.goTo} current={i === active} onClick={() => onSelect(i)} />
      ))}
    </div>
  );
}
