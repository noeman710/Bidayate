import Image from "next/image";
import type { directoryFor } from "@/content/destinations";
import type { Locale } from "@/content/routes";
import { TileLink } from "../../ui/Actions";
import { Icon } from "../../ui/Icon";

export type DirectoryItem = ReturnType<typeof directoryFor>[number];

export function DestinationRow({ l, item }: { l: Locale; item: DirectoryItem }) {
  return (
    <li>
      <TileLink l={l} href={item.href} intent={item.intent} className="destination-row" data-destination={item.id}>
        <span className="destination-thumb"><Image src={item.image} alt="" fill sizes="96px" style={{ objectPosition: item.focus }} /></span>
        <span className="destination-name">{item.name}</span>
        <span className="destination-arrow" aria-hidden="true"><Icon name="arrow" size={24} /></span>
      </TileLink>
    </li>
  );
}
