import type { Key } from "@/messages/site";
import { featuredDestinations } from "./destinations";
import { legacyServices, registry, type Intent } from "./registry";
import { photoFocus } from "./photos";
import { routeId, groups } from "./routes";
import { covers } from "./site";

/** A local photograph with its crop and the uniform navy tint that keeps white text readable. */
export type MenuPhoto = { name: string; focus: string; tint: number };

export type MenuItem = { route: number; slug?: string; photo: MenuPhoto; countryId?: string };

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

const tints: Record<string, number> = {
  hero: 0.54,
  consultation: 0.54,
  traveler: 0.58,
  newhome: 0.52,
  digital: 0.58,
  "cities/barcelona": 0.45,
  worldwide: 0.45,
  spain: 0.48,
  office: 0.58,
  study: 0.58,
  documents: 0.6,
  phone: 0.54,
  "process/review": 0.54,
  "process/prepare": 0.54,
  "process/request": 0.54,
};
const defaultTint = 0.58;

const photo = (name: string): MenuPhoto => ({ name, focus: photoFocus(name), tint: tints[name] ?? defaultTint });

const resourcePhotos: Record<number, string> = { 20: "study", 23: "documents", 25: "phone" };

/** Header menus keyed by route id. */
export const menus: Record<number, Menu> = {
  2: {
    id: 2,
    items: [
      ...registry.map((category) => ({ route: category.route, photo: photo(category.photo) })),
      ...legacyServices
        .filter((item) => item.published)
        .map((item) => ({ route: item.route, photo: photo(covers[item.route]) })),
    ],
    overview: "menuAllServices",
    feature: { photo: photo("consultation"), title: "menuServicesTitle", caption: "menuServicesCaption", action: {} },
  },
  17: {
    id: 17,
    items: featuredDestinations.map((place) => ({
      route: place.route,
      slug: place.slug,
      countryId: place.id,
      photo: photo(place.photo),
    })),
    overview: "menuPlacesAction",
    feature: {
      photo: photo("worldwide"),
      title: "menuPlacesTitle",
      caption: "menuPlacesCaption",
      action: { route: routeId.destinations, label: "menuPlacesAction" },
    },
  },
  19: {
    id: 19,
    items: groups[routeId.resources].map((route) => ({ route, photo: photo(resourcePhotos[route] ?? "office") })),
    overview: "menuAllResources",
    feature: {
      photo: photo("office"),
      title: "menuResourcesTitle",
      caption: "menuResourcesCaption",
      action: { route: routeId.blog, label: "menuResourcesAction" },
    },
  },
};
