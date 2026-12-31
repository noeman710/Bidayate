/** The part of the world shown beside the sign-in form, in degrees. public/map/dots.svg is drawn for exactly this part. */
export const mapWindow = { west: -112, east: 72, north: 72, south: -36 };
/** Units per degree in the drawing. */
export const mapScale = 10;
export const mapSize = {
  width: (mapWindow.east - mapWindow.west) * mapScale,
  height: (mapWindow.north - mapWindow.south) * mapScale,
};
export const project = (lat: number, lng: number) => ({
  x: (lng - mapWindow.west) * mapScale,
  y: (mapWindow.north - lat) * mapScale,
});
export const onMap = (lat: number, lng: number) =>
  lat < mapWindow.north && lat > mapWindow.south && lng > mapWindow.west && lng < mapWindow.east;
