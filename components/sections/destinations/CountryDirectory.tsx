"use client";

import { useState } from "react";
import { countryAliases, type worldwideDirectory } from "@/content/destinations";
import type { Locale } from "@/content/routes";
import { flowText } from "@/messages/flows";
import { formText } from "@/messages/forms";
import { text } from "@/messages/site";
import { TileLink } from "../../ui/Actions";
import { Input } from "../../ui/Field";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";

const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const aliases = countryAliases();

export function CountryDirectory({ l, items }: { l: Locale; items: ReturnType<typeof worldwideDirectory> }) {
  const [query, setQuery] = useState("");
  const [europe, setEurope] = useState(false);
  const term = fold(query);
  const abbreviation = term === "uk" ? "gb" : term === "us" || term === "usa" ? "us" : undefined;
  const matches = items.filter(item => {
    if (europe && !item.europe) return false;
    if (abbreviation) return item.id === abbreviation;
    return !term || fold(item.name).includes(term) || fold(aliases[item.id]).includes(term);
  });
  const search = formText(l, "searchCountry");

  return (
    <div className="country-directory">
      <div className="country-tools">
        <Input type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder={search} aria-label={search} />
        {[false, true].map(region => (
          <Button key={String(region)} variant={region === europe ? "primary" : "secondary"} aria-pressed={region === europe} onClick={() => setEurope(region)}>
            {text(l, region ? "europe" : "menuAllDestinations")}
          </Button>
        ))}
      </div>
      {matches.length ? (
        <ul>{matches.map(item => (
          <li key={item.id}>
            <TileLink l={l} className="country-link" href={item.href} intent={item.intent} data-destination={item.id}>
              {item.name}<Icon name="arrow" size={18} />
            </TileLink>
          </li>
        ))}</ul>
      ) : <p role="status">{flowText(l, "noCountry")}</p>}
    </div>
  );
}
