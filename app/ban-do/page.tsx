import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./map.css";
import { NeighborhoodMap } from "./neighborhood-map";

export const metadata: Metadata = {
  title: "Bản đồ ăn trưa quanh Landmark",
  description: "Mấy quán ăn trưa đã chọn quanh tòa Tasco và Landmark 72.",
};

export default function MapPage() {
  return <NeighborhoodMap />;
}
