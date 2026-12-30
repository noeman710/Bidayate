import Image from "next/image";
import type { Locale } from "@/content/routes";
import { TileLink, type Intent } from "../../ui/Actions";
import { Icon } from "../../ui/Icon";

export type DirectoryItem = {
  id: string;
  name: string;
  image: string;
  focus: string;
  href: string;
  intent?: Intent;
  carry?: string;
};

export function DestinationRow({ l, item }: { l: Locale; item: DirectoryItem }) {
  return (
    <li>
      <TileLink
        l={l}
        href={item.href}
        intent={item.intent}
        carry={item.carry}
        className="destination-row"
        data-destination={item.id}
      >
        <span className="destination-thumb">
          <Image src={item.image} alt="" fill sizes="96px" style={{ objectPosition: item.focus }} />
        </span>
        <span className="destination-name">{item.name}</span>
        <span className="destination-arrow" aria-hidden="true">
          <Icon name="arrow" size={24} />
        </span>
      </TileLink>
    </li>
  );
}
