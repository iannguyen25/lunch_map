export type CommunityPoi = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  note: string;
  suggestion: string;
  review: string;
  rating: number | null;
  dishes: string;
  images: string[];
  updatedAt: string;
};

export function validPoi(value: unknown): value is CommunityPoi {
  if (!value || typeof value !== "object") return false;
  const poi = value as CommunityPoi;
  return (
    typeof poi.id === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(poi.id) &&
    typeof poi.name === "string" && poi.name.trim().length > 0 && poi.name.length <= 80 &&
    typeof poi.latitude === "number" && poi.latitude >= 21.005 && poi.latitude <= 21.03 &&
    typeof poi.longitude === "number" && poi.longitude >= 105.77 && poi.longitude <= 105.8 &&
    [poi.note, poi.suggestion, poi.review, poi.dishes].every((text) => typeof text === "string" && text.length <= 1200) &&
    (poi.rating === null || (Number.isInteger(poi.rating) && poi.rating >= 1 && poi.rating <= 5)) &&
    Array.isArray(poi.images) && poi.images.length <= 8 &&
    poi.images.every((url) => typeof url === "string" && /^https:\/\/[^\s]+\.public\.blob\.vercel-storage\.com\//.test(url)) &&
    typeof poi.updatedAt === "string"
  );
}
