"use client";

import { useMemo } from "react";
import { Combobox } from "@/components/ui/Combobox";
import type { Guidance } from "@/components/ui/Field";
import { countryAliases } from "@/content/destinations";
import type { Locale } from "@/content/routes";
import { flowText } from "@/messages/flows";
import { formText } from "@/messages/forms";

type Props = Omit<Guidance, "l"> & {
  locale: Locale;
  caption: string;
  placeholder?: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
  control: { name: string; required: boolean; disabled?: boolean; readOnly?: boolean };
};

export function CountrySelect({ locale, caption, placeholder, ...props }: Props) {
  const english = useMemo(() => countryAliases(), []);
  return (
    <Combobox
      {...props}
      l={locale}
      label={caption}
      aliases={english}
      pinFirst
      placeholder={placeholder ?? formText(locale, "selectDestination")}
      searchPlaceholder={formText(locale, "searchCountry")}
      listLabel={flowText(locale, "countries")}
      emptyLabel={flowText(locale, "noCountry")}
      clearLabel={flowText(locale, "clearSearch")}
    />
  );
}
