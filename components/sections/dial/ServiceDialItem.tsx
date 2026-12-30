import type { Locale } from "@/content/routes";
import { DialLink } from "../../ui/DialLink";
import type { DialService } from "./types";

export function ServiceDialItem({
  l,
  service,
  active,
  onSelect,
}: {
  l: Locale;
  service: DialService;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <DialLink
      l={l}
      href={service.href}
      intent={service.intent}
      className="dial-item"
      data-service={service.id}
      aria-current={active || undefined}
      tabIndex={active ? 0 : -1}
      onSelect={active ? undefined : onSelect}
    >
      <span className="dial-title">{service.title}</span>
      <span className="dial-note" aria-hidden={!active || undefined}>
        {service.description}
      </span>
    </DialLink>
  );
}
