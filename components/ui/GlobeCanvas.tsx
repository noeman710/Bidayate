"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import GlobeGL, { type GlobeMethods } from "react-globe.gl";
import { MeshPhongMaterial } from "three";
import centers from "@/content/country-centers.json";
import { globe, media } from "@/lib/motion";
import type { GlobeProps } from "./Globe";

type Country = { code: string; geometry: { type: string; coordinates: number[][][][] } };
type Place = { lat: number; lng: number };

const mapFile = "/map/countries.json";
const place = (code?: string): Place | undefined => {
  const found = code ? (centers as Record<string, number[]>)[code] : undefined;
  return found && { lat: found[0], lng: found[1] };
};

/** Looks at the middle of the way, leaning towards the country. */
function view(target?: Place) {
  const { origin, rest } = globe;
  if (!target) return { lat: rest.lat, lng: rest.lng };
  const turn = ((target.lng - origin.lng + 540) % 360) - 180;
  const lat = origin.lat * (1 - globe.lean) + target.lat * globe.lean;
  return { lat: Math.max(-globe.tilt, Math.min(globe.tilt, lat)), lng: origin.lng + turn * globe.lean };
}

/** react-globe.gl in the site's colours. See Globe for when it loads. */
export default function GlobeCanvas({ to, onPick, size, running }: GlobeProps & { size: number; running: boolean }) {
  const ref = useRef<GlobeMethods>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [ready, setReady] = useState(false);
  const [moving] = useState(() => window.matchMedia(media.motion).matches);
  const [colors] = useState(() => {
    const style = getComputedStyle(document.body);
    const token = (name: string) => style.getPropertyValue(name).trim();
    return {
      sea: token("--sky"),
      land: token("--globe-land"),
      border: token("--globe-border"),
      chosen: token("--ink"),
    };
  });
  const [sea] = useState(
    () =>
      new MeshPhongMaterial({ color: colors.sea, emissive: colors.sea, emissiveIntensity: globe.glow, shininess: 0 }),
  );
  const target = useMemo(() => place(to), [to]);

  useEffect(() => {
    const request = new AbortController();
    fetch(mapFile, { signal: request.signal })
      .then((response) => response.json())
      .then(setCountries)
      .catch(() => {});
    return () => request.abort();
  }, []);

  useEffect(() => {
    if (!ready || !ref.current) return;
    const controls = ref.current.controls();
    controls.enableZoom = false;
    controls.enablePan = false;
    root.current?.closest<HTMLElement>(".world")?.setAttribute("data-ready", "true");
  }, [ready]);

  useEffect(() => {
    if (ready) ref.current?.pointOfView({ ...view(target), altitude: globe.altitude }, moving ? globe.travel : 0);
  }, [ready, target, moving]);

  useEffect(() => {
    if (!ready) return;
    if (running) ref.current?.resumeAnimation();
    else ref.current?.pauseAnimation();
  }, [ready, running]);

  // The library can report that it is ready before React has put this component on the page.
  const whenMounted = () => {
    requestAnimationFrame(() => (root.current ? setReady(true) : whenMounted()));
  };
  const ends = useMemo(() => (target ? [globe.origin, target] : [globe.origin]), [target]);
  const routes = useMemo(() => (target ? [target] : []), [target]);
  const { origin } = globe;
  return (
    <div ref={root}>
      <GlobeGL
        ref={ref}
        width={size}
        height={size}
        backgroundColor="rgba(0,0,0,0)"
        animateIn={false}
        globeMaterial={sea}
        onGlobeReady={whenMounted}
        showAtmosphere={false}
        showPointerCursor={Boolean(onPick)}
        polygonsData={countries}
        polygonGeoJsonGeometry={(country) => (country as Country).geometry as never}
        polygonCapColor={(country) => ((country as Country).code === to ? colors.chosen : colors.land)}
        polygonSideColor={(country) => ((country as Country).code === to ? colors.chosen : colors.border)}
        polygonStrokeColor={() => colors.border}
        polygonAltitude={(country) => ((country as Country).code === to ? globe.raised : globe.land)}
        polygonsTransitionDuration={moving ? globe.lift : 0}
        onPolygonClick={(country) => onPick?.((country as Country).code)}
        arcsData={routes}
        arcStartLat={() => origin.lat}
        arcStartLng={() => origin.lng}
        arcEndLat={(end) => (end as Place).lat}
        arcEndLng={(end) => (end as Place).lng}
        arcColor={() => colors.chosen}
        arcStroke={globe.arc.width}
        arcAltitudeAutoScale={globe.arc.height}
        arcDashLength={moving ? globe.arc.dash : 1}
        arcDashGap={moving ? globe.arc.gap : 0}
        arcDashAnimateTime={moving ? globe.arc.time : 0}
        arcsTransitionDuration={0}
        pointsData={ends}
        pointColor={() => colors.chosen}
        pointRadius={globe.pin.radius}
        pointAltitude={globe.pin.height}
        pointsTransitionDuration={0}
        ringsData={moving ? ends : []}
        ringColor={() => colors.chosen}
        ringAltitude={globe.pin.height}
        ringMaxRadius={globe.pin.ring}
        ringPropagationSpeed={globe.pin.speed}
        ringRepeatPeriod={globe.pin.every}
      />
    </div>
  );
}
