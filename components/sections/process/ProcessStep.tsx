import Image from "next/image";
import type { ProcessItem } from "@/content/process";

export function ProcessStep({ step, active }: { step: ProcessItem; active: boolean }) {
  return (
    <li className="process-step" data-step={step.id} data-active={active || undefined}>
      <div className="process-photo">
        <Image
          src={step.image}
          alt={step.alt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 34vw"
          style={{ objectPosition: step.focus }}
        />
      </div>
      <div className="process-copy">
        <span className="process-number" aria-hidden="true">
          {step.number}
        </span>
        <h3>{step.title}</h3>
        <p>{step.description}</p>
      </div>
    </li>
  );
}
