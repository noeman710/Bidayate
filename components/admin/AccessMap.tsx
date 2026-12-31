import Image from "next/image";
import centers from "@/content/country-centers.json";
import { flagSrc, hasLandmark, worldwideDirectory } from "@/content/destinations";
import { mapSize, onMap, project } from "@/lib/admin/map";
import { globe } from "@/lib/motion";
import { accessScene } from "@/messages/staff";

type Point = { x: number; y: number };
const office = project(globe.origin.lat, globe.origin.lng);
/** The countries that have their own photo on the website, as far as they fit on this map. */
const stops = worldwideDirectory("en").flatMap(({ id, code }) => {
  if (!hasLandmark(id)) return [];
  const [lat, lng] = (centers as unknown as Record<string, [number, number]>)[code];
  return onMap(lat, lng) ? [{ code, ...project(lat, lng) }] : [];
});

/** A curve between two places. `lift` is how far it rises, as a share of its length. */
const arc = (from: Point, to: Point, lift: number) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return `Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 - length * lift} ${to.x} ${to.y}`;
};
const start = `M${office.x} ${office.y}`;
/** The airplane visits every country and comes home in between. */
const tour = start + stops.map((stop) => arc(office, stop, 0.32) + arc(stop, office, 0.08)).join("");
const place = ({ x, y }: Point) => ({
  left: `${(x / mapSize.width) * 100}%`,
  top: `${(y / mapSize.height) * 100}%`,
});

/** Routes from the office drawn over a dotted map, after Travel Connect Signin (see docs/credits.md). */
export function AccessMap() {
  return (
    <div aria-hidden className="relative w-full" style={{ aspectRatio: mapSize.width / mapSize.height }}>
      <div className="access-dots absolute inset-0 bg-background" />
      <svg viewBox={`0 0 ${mapSize.width} ${mapSize.height}`} className="absolute inset-0 size-full" fill="none">
        {stops.map((stop, i) => (
          <path
            key={stop.code}
            d={start + arc(office, stop, 0.32)}
            pathLength={1}
            className="access-route stroke-primary"
            style={{ animationDelay: `${0.3 + i * 0.18}s` }}
          />
        ))}
        <g className="access-plane fill-primary">
          <path
            transform="translate(-32 -32)"
            d="M61 32c0-2.4-4.6-4.4-10.2-4.4H39.2L25.4 7.2a2.6 2.6 0 0 0-2.2-1.2h-3.5c-.9 0-1.5.9-1.2 1.7l7 19.9H13.6l-5-6.6a2 2 0 0 0-1.6-.8H4.8c-.8 0-1.4.8-1.1 1.6L6.8 32l-3.1 10.200c-.3.8.3 1.600 1.100 1.600H7a2 2 0 0 0 1.600-.8l5-6.600h11.900l-7 19.900c-.3.8.3 1.700 1.200 1.700h3.500c.9 0 1.700-.5 2.200-1.200l13.800-20.400h11.600C56.400 36.400 61 34.400 61 32Z"
          />
          <animateMotion path={tour} dur={`${stops.length * 9}s`} rotate="auto" repeatCount="indefinite" />
        </g>
      </svg>
      {stops.map((stop, i) => (
        <span
          key={stop.code}
          className="access-stop absolute size-4 -translate-1/2 overflow-hidden rounded-full border-2 border-background shadow-md max-sm:border sm:size-6 xl:size-7"
          style={{ ...place(stop), animationDelay: `${1 + i * 0.18}s` }}
        >
          <Image src={flagSrc(stop.code)} alt="" fill sizes="28px" className="object-cover" unoptimized />
        </span>
      ))}
      <span className="absolute size-3.5 -translate-1/2 rounded-full bg-primary" style={place(office)}>
        <span className="access-pulse absolute inset-0 rounded-full bg-primary" />
        <span className="absolute top-1/2 right-full mr-2.5 -translate-y-1/2 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground max-sm:hidden">
          {accessScene.office}
        </span>
      </span>
    </div>
  );
}
