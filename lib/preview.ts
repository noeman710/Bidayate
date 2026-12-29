/** The component preview exists only under `next dev`. */
export const isPreview = (path: string[]) =>
  process.env.NODE_ENV === "development" && path.length === 2 && path[0] === "dev" && path[1] === "components";
