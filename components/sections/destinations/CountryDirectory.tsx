"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { countryAliases, regions, type Region, type worldwideDirectory } from "@/content/destinations";
import type { Locale } from "@/content/routes";
import { directory, media } from "@/lib/motion";
import { flowText } from "@/messages/flows";
import { formText } from "@/messages/forms";
import { text, type Key } from "@/messages/site";
import { TileLink } from "../../ui/Actions";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Field";
import { Globe } from "../../ui/Globe";
import { Icon } from "../../ui/Icon";

const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const aliases = countryAliases();
const shortNames: Record<string, string> = { uk: "gb", us: "us", usa: "us" };
type Filter = "popular" | Region;
const filters: Record<Filter, Key> = {
  popular: "regionPopular",
  africa: "regionAfrica",
  americas: "regionAmericas",
  asia: "regionAsia",
  europe: "regionEurope",
  oceania: "regionOceania",
};

/** Popular countries first, then one region at a time. The globe turns to the country being looked at. */
export function CountryDirectory({ l, items }: { l: Locale; items: ReturnType<typeof worldwideDirectory> }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("popular");
  const [open, setOpen] = useState(false);
  const popular = items.filter((item) => item.popular);
  const [active, setActive] = useState(popular[0].id);
  const touring = useRef(true);
  const root = useRef<HTMLDivElement>(null);
  const term = fold(query);
  const matches = items.filter((item) => {
    if (shortNames[term]) return item.id === shortNames[term];
    if (term) return fold(item.name).includes(term) || fold(aliases[item.id]).includes(term);
    return filter === "popular" ? item.popular : item.region === filter;
  });
  const listed = new Set(matches.map((item) => item.id));
  const limit = open ? Infinity : directory.shown;
  const country = items.find((item) => item.id === active)!;
  const search = formText(l, "searchCountry");
  const order = popular.map((item) => item.id).join(" ");

  // Until someone chooses, the globe visits the popular countries in turn.
  useEffect(() => {
    const ids = order.split(" ");
    const timer = setInterval(() => {
      if (!touring.current || !window.matchMedia(media.motion).matches || document.hidden) return;
      setActive((now) => ids[(ids.indexOf(now) + 1) % ids.length]);
    }, directory.visit);
    return () => clearInterval(timer);
  }, [order]);

  const look = (id: string) => {
    touring.current = false;
    setActive(id);
  };
  const choose = (next: Filter) => {
    setFilter(next);
    setQuery("");
    setOpen(false);
    const first = items.find((item) => (next === "popular" ? item.popular : item.region === next));
    if (first) look(first.id);
  };

  let place = 0;
  return (
    <div ref={root} className="country-directory">
      <div className="country-globe">
        <Globe
          to={country.code}
          onPick={(code) => {
            const found = items.find((item) => item.code === code);
            if (found) look(found.id);
          }}
        />
        <p className="country-now" aria-hidden="true">
          <Image key={country.id} src={country.flag} alt="" width={48} height={36} unoptimized />
          <span>
            {text(l, "journey")} <strong>{country.name}</strong>
          </span>
        </p>
      </div>
      <div className="country-side">
        <div className="country-tools">
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(false);
            }}
            placeholder={search}
            aria-label={search}
          />
          <div className="country-regions">
            {(["popular", ...regions] as Filter[]).map((name) => {
              const on = !term && name === filter;
              return (
                <Button
                  key={name}
                  size="small"
                  variant={on ? "primary" : "secondary"}
                  aria-pressed={on}
                  onClick={() => choose(name)}
                >
                  {text(l, filters[name])}
                </Button>
              );
            })}
          </div>
        </div>
        <p className="sr-only" role="status">
          {term ? (matches.length ? matches.length : flowText(l, "noCountry")) : ""}
        </p>
        {/* Every country stays in the page, so each one can be found and linked. */}
        <ul>
          {items.map((item) => {
            const shown = listed.has(item.id) && place++ < limit;
            return (
              <li
                key={item.id}
                hidden={!shown}
                data-active={item.id === active || undefined}
                onPointerEnter={() => look(item.id)}
                onFocus={() => look(item.id)}
              >
                <TileLink l={l} className="country-link" href={item.href} data-destination={item.id}>
                  <Image src={item.flag} alt="" width={40} height={30} unoptimized />
                  <span>{item.name}</span>
                  <Icon name="arrow" size={18} />
                </TileLink>
              </li>
            );
          })}
        </ul>
        {!matches.length && <p>{flowText(l, "noCountry")}</p>}
        {matches.length > limit && (
          <Button variant="secondary" onClick={() => setOpen(true)}>
            {text(l, "showAll").replace("{count}", String(matches.length))}
          </Button>
        )}
      </div>
    </div>
  );
}
