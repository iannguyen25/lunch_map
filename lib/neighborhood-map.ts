import { restaurants } from "./menu";

// Tâm footprint của tòa Tasco trên OSM. Có thể đổi điểm này nếu văn phòng ở lối vào khác.
export const office = {
  name: "Tòa Tasco",
  latitude: 21.0156677,
  longitude: 105.7828859,
  locationSource: "https://www.openstreetmap.org/way/845002110",
  locationVerifiedAt: "2026-12-17",
} as const;

export const buildings = [
  {
    id: "landmark",
    name: "Landmark 72",
    latitude: 21.0172931,
    longitude: 105.7839693,
    locationSource: "https://www.openstreetmap.org/way/1327061631",
    restaurantNames: restaurants
      .filter((restaurant) => restaurant.building === "Landmark 72")
      .map((restaurant) => restaurant.name),
  },
  {
    id: "palace",
    name: "Landmark Palace",
    latitude: 21.017833,
    longitude: 105.7836461,
    locationSource: "https://www.openstreetmap.org/node/12277048849",
    restaurantNames: restaurants
      .filter((restaurant) => restaurant.building === "Landmark Palace")
      .map((restaurant) => restaurant.name),
  },
] as const;

export const restaurantGeoJson = {
  type: "FeatureCollection",
  features: restaurants.map((restaurant) => ({
    type: "Feature" as const,
    properties: {
      name: restaurant.name,
      building: restaurant.building,
      floor: restaurant.floor,
      locationSource: restaurant.locationSource,
      locationVerifiedAt: restaurant.locationVerifiedAt,
    },
    geometry: {
      type: "Point" as const,
      coordinates: [restaurant.longitude, restaurant.latitude],
    },
  })),
} as const;
