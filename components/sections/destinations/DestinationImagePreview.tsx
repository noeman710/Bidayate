import Image from "next/image";
import type { DirectoryItem } from "./DestinationRow";

/** One persistent frame holding every photograph. */
export function DestinationImagePreview({ items, load }: { items: DirectoryItem[]; load: boolean }) {
  return (
    <div className="destination-preview" aria-hidden="true">
      <div className="destination-frame">
        {items.map((item) => (
          <div key={item.id} className="destination-shot">
            {load && (
              <Image
                src={item.image}
                alt=""
                fill
                sizes="400px"
                loading="eager"
                decoding="async"
                style={{ objectPosition: item.focus }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
