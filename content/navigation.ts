import type { Key } from "@/messages/site";
import { featuredDestinations } from "./destinations";
import { legacyServices, registry, type Intent } from "./registry";
import { groups } from "./routes";
import { covers } from "./site";

/** A local photograph with its crop and the uniform navy tint that keeps white text readable. */
export type MenuPhoto = { name: string; focus: string; tint: number };

export type MenuItem = { route: number; photo: MenuPhoto; countryId?: string };

export type Menu = {
  id: number;
  items: readonly MenuItem[];
  overview: Key;
  feature: {
    photo: MenuPhoto;
    title: Key;
    caption: Key;
    /** Stable target. Without a route the action opens the consultation form. */
    action: { route?: number; label?: Key; intent?: Intent };
  };
};

const crops: Record<string, [focus: string, tint: number]> = {
  hero: ["50% 40%", 0.54],
  consultation: ["50% 40%", 0.54],
  traveler: ["50% 42%", 0.58],
  newhome: ["50% 38%", 0.52],
  digital: ["50% 40%", 0.58],
  "cities/barcelona": ["50% 62%", 0.45],
  worldwide: ["50% 62%", 0.45],
  spain: ["50% 48%", 0.48],
  office: ["50% 40%", 0.58],
  study: ["50% 35%", 0.58],
  documents: ["50% 50%", 0.6],
  phone: ["50% 40%", 0.54],
  "process/review": ["50% 45%", 0.54],
  "process/prepare": ["50% 45%", 0.54],
  "process/request": ["50% 45%", 0.54],
};

const photo = (name: string): MenuPhoto => {
  const [focus, tint] = crops[name] ?? ["50% 40%", 0.58];
  return { name, focus, tint };
};

const resourcePhotos: Record<number, string> = { 20: "study", 23: "documents", 25: "phone" };

/** Header menus keyed by route id. */
export const menus: Record<number, Menu> = {
  2: {
    id: 2,
    items: [
      ...registry.map(category => ({ route: category.route, photo: photo(category.photo) })),
      ...legacyServices.filter(item => item.published).map(item => ({ route: item.route, photo: photo(covers[item.route]) })),
    ],
    overview: "menuAllServices",
    feature: { photo: photo("consultation"), title: "menuServicesTitle", caption: "menuServicesCaption", action: {} },
  },
  17: {
    id: 17,
    items: featuredDestinations.map(place => ({ route: place.route, countryId: place.id, photo: photo(place.photo) })),
    overview: "menuPlacesAction",
    feature: { photo: photo("worldwide"), title: "menuPlacesTitle", caption: "menuPlacesCaption", action: { route: 17, label: "menuPlacesAction" } },
  },
  19: {
    id: 19,
    items: groups[19].map(route => ({ route, photo: photo(resourcePhotos[route] ?? "office") })),
    overview: "menuAllResources",
    feature: { photo: photo("office"), title: "menuResourcesTitle", caption: "menuResourcesCaption", action: { route: 20, label: "menuResourcesAction" } },
  },
};
