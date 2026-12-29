import type { Locale } from "@/content/routes";
import { ServiceDialItem } from "./ServiceDialItem";
import type { DialService } from "./types";

type Props = { l: Locale; services: DialService[]; active: number; label: string; onSelect: (i: number) => void };

export function ServiceDialNavigation({ l, services, active, label, onSelect }: Props) {
  return (
    <nav className="dial-nav" aria-label={label}>
      <span className="dial-guide" aria-hidden="true" />
      <span className="dial-dot" aria-hidden="true" />
      <ul>
        {services.map((service, i) => (
          <li key={service.id}>
            <ServiceDialItem l={l} service={service} active={i === active} onSelect={() => onSelect(i)} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
