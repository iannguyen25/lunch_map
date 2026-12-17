"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, LocateFixed, MapPin, Minus, Plus, Pencil, PlusCircle } from "lucide-react";
import { menus } from "../../lib/curated";
import { restaurants } from "../../lib/menu";
import { buildings, office, restaurantGeoJson } from "../../lib/neighborhood-map";
import { type CommunityPoi, poiCategory } from "../../lib/community-pois";
import { MapEditor } from "./map-editor";

type MapInstance = import("maplibre-gl").Map;
type BuildingId = (typeof buildings)[number]["id"];

function fitAll(map: MapInstance, reduced: boolean, expanded: boolean) {
  const points = [office, ...buildings];
  const west = Math.min(...points.map((point) => point.longitude));
  const east = Math.max(...points.map((point) => point.longitude));
  const south = Math.min(...points.map((point) => point.latitude));
  const north = Math.max(...points.map((point) => point.latitude));
  const desktop = window.innerWidth >= 900;
  map.fitBounds(
    [
      [west, south],
      [east, north],
    ],
    {
      padding: desktop
        ? { top: 100, bottom: 80, left: 70, right: 500 }
        : { top: 145, bottom: expanded ? 430 : 300, left: 35, right: 35 },
      maxZoom: 16.4,
      duration: reduced ? 0 : 420,
    },
  );
}

function paintEditorialMap(map: MapInstance) {
  const colors: Record<string, ["background-color" | "fill-color" | "line-color", string]> = {
    background: ["background-color", "#f5f2e8"],
    park: ["fill-color", "#dce4cf"],
    landcover_wood: ["fill-color", "#dce4cf"],
    water: ["fill-color", "#d9e5df"],
    building: ["fill-color", "#e6e2d7"],
    highway_minor: ["line-color", "#fffdf5"],
    highway_major_inner: ["line-color", "#fffaf0"],
    highway_motorway_inner: ["line-color", "#f3eddd"],
    highway_path: ["line-color", "#e8dfc7"],
  };
  for (const [id, [property, color]] of Object.entries(colors)) {
    if (map.getLayer(id)) map.setPaintProperty(id, property, color);
  }
  for (const id of [
    "label_other",
    "label_village",
    "highway-shield-non-us",
    "highway-shield-us-interstate",
    "road_shield_us",
    "airport",
  ]) {
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
  }
  for (const id of ["highway-name-minor", "highway-name-major"]) {
    if (map.getLayer(id)) map.setPaintProperty(id, "text-color", "#818475");
  }
}

export function NeighborhoodMap() {
  const canvas = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const markerElements = useRef<Record<string, HTMLElement>>({});
  const [mapFailed, setMapFailed] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeBuilding, setActiveBuilding] = useState<BuildingId | null>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [pois, setPois] = useState<CommunityPoi[]>([]);
  const [selectedPoi, setSelectedPoi] = useState<CommunityPoi | null>(null);
  const [editingPoi, setEditingPoi] = useState<CommunityPoi | null>(null);
  const [editor, setEditor] = useState(false);
  const [editorAvailable, setEditorAvailable] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [poiError, setPoiError] = useState("");
  const reduced = useReducedMotion();
  const selected = restaurants.find((restaurant) => restaurant.name === selectedName);
  const selectedMenu = selected ? menus[selected.name] : undefined;

  useEffect(() => {
    fetch("/api/map-pois", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Chưa tải được điểm đóng góp.");
        return response.json();
      })
      .then((data) => setPois(data.pois))
      .catch(() => setPoiError("Chưa tải được điểm đóng góp."));
    fetch("/api/map-auth")
      .then((response) => response.json())
      .then((data) => { setEditor(!!data.editor); setEditorAvailable(!!data.available); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let disposed = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    async function start() {
      try {
        const maplibre = await import("maplibre-gl");
        if (disposed || !canvas.current) return;
        maplibre.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
        const map = new maplibre.Map({
          container: canvas.current,
          style: "https://tiles.openfreemap.org/styles/positron",
          center: [105.7835, 21.0167],
          zoom: 15,
          minZoom: 13,
          maxZoom: 19,
          dragRotate: false,
          attributionControl: false,
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.on("load", () => {
          if (disposed) return;
          if (timeout) clearTimeout(timeout);
          paintEditorialMap(map);
          map.addSource("curated-restaurants", {
            type: "geojson",
            data: restaurantGeoJson,
          });
          const officeElement = document.createElement("div");
          officeElement.className = "map-office-marker";
          officeElement.textContent = "TASCO · MÌNH Ở ĐÂY";
          new maplibre.Marker({ element: officeElement, anchor: "bottom" })
            .setLngLat([office.longitude, office.latitude])
            .addTo(map);
          for (const building of buildings) {
            const element = document.createElement("button");
            element.type = "button";
            element.className = "map-building-marker";
            element.setAttribute(
              "aria-label",
              `${building.name}, ${building.restaurantNames.length} quán ăn`,
            );
            element.innerHTML = `<span>${building.restaurantNames.length}</span><small>${building.name}</small>`;
            element.addEventListener("click", () => {
              setActiveBuilding(building.id);
              setSelectedName(null);
              setExpanded(true);
            });
            markerElements.current[building.id] = element;
            new maplibre.Marker({ element, anchor: "bottom" })
              .setLngLat([building.longitude, building.latitude])
              .addTo(map);
          }
          fitAll(map, !!reduced, false);
          setMapReady(true);
          setMapFailed(false);
        });
        map.on("error", () => {
          if (!map.loaded()) setMapFailed(true);
        });
        timeout = setTimeout(() => {
          if (!map.loaded()) setMapFailed(true);
        }, 12000);
      } catch {
        if (!disposed) setMapFailed(true);
      }
    }
    start();
    return () => {
      disposed = true;
      if (timeout) clearTimeout(timeout);
      mapRef.current?.remove();
      mapRef.current = null;
      markerElements.current = {};
    };
  }, [reduced]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    let disposed = false;
    const markers: import("maplibre-gl").Marker[] = [];
    import("maplibre-gl").then(({ Marker }) => {
      if (disposed || mapRef.current !== map) return;
      for (const poi of pois) {
        const element = document.createElement("button");
        element.type = "button";
        element.className = `map-poi-marker${selectedPoi?.id === poi.id ? " is-active" : ""}`;
        const category = poiCategory(poi.category);
        element.style.setProperty("--poi-color", category.color);
        const icon = document.createElement("span");
        icon.className = "map-poi-icon";
        icon.textContent = category.icon;
        icon.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = poi.name;
        element.append(icon, label);
        element.setAttribute("aria-label", `Xem ${poi.name} (${category.label})`);
        element.addEventListener("click", () => {
          setSelectedPoi(poi);
          setSelectedName(null);
          setEditingPoi(null);
          setExpanded(true);
        });
        markers.push(new Marker({ element, anchor: "bottom" }).setLngLat([poi.longitude, poi.latitude]).addTo(map));
      }
    });
    return () => { disposed = true; markers.forEach((marker) => marker.remove()); };
  }, [pois, mapReady, selectedPoi?.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !placing) return;
    const pick = (event: import("maplibre-gl").MapMouseEvent) => {
      setEditingPoi({
        id: crypto.randomUUID(), name: "", category: "quan-an", latitude: event.lngLat.lat,
        longitude: event.lngLat.lng, note: "", suggestion: "", review: "",
        rating: null, dishes: "", images: [], updatedAt: "",
      });
      setPlacing(false);
      setExpanded(true);
    };
    map.once("click", pick);
    return () => { map.off("click", pick); };
  }, [placing, mapReady]);

  useEffect(() => {
    for (const building of buildings) {
      markerElements.current[building.id]?.classList.toggle(
        "is-active",
        building.id === activeBuilding,
      );
    }
    const building = buildings.find((item) => item.id === activeBuilding);
    if (building && mapRef.current && mapReady) {
      mapRef.current.easeTo({
        center: [building.longitude, building.latitude],
        zoom: Math.max(mapRef.current.getZoom(), 16.6),
        offset: window.innerWidth >= 900 ? [-180, 0] : [0, -110],
        duration: reduced ? 0 : 360,
      });
    }
  }, [activeBuilding, mapReady, reduced]);

  function showRestaurant(name: string) {
    const restaurant = restaurants.find((item) => item.name === name);
    if (!restaurant) return;
    setSelectedName(name);
    setSelectedPoi(null);
    setEditingPoi(null);
    setActiveBuilding(
      restaurant.building === "Landmark 72" ? "landmark" : "palace",
    );
    setExpanded(true);
  }

  function resetView() {
    setSelectedName(null);
    setSelectedPoi(null);
    setEditingPoi(null);
    setPlacing(false);
    setActiveBuilding(null);
    setExpanded(false);
    if (mapRef.current) fitAll(mapRef.current, !!reduced, false);
  }

  async function login() {
    setLoginError("");
    try {
      const response = await fetch("/api/map-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) return setLoginError(data.error || "Chưa đăng nhập được.");
      setEditor(true);
      setLoginOpen(false);
      setPassword("");
    } catch {
      setLoginError("Chưa kết nối được. Cậu thử lại nhé.");
    }
  }

  async function savePoi(poi: CommunityPoi) {
    const response = await fetch("/api/map-pois", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ poi }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Chưa lưu được.");
    setPois(data.pois);
    setSelectedPoi(data.pois.find((item: CommunityPoi) => item.id === poi.id) || null);
    setEditingPoi(null);
  }

  return (
    <main className="food-map-page">
      <div ref={canvas} className="food-map-canvas" aria-label="Bản đồ khu Tasco và Landmark 72" />
      {mapFailed && (
        <div className="food-map-fallback" role="status">
          Bản đồ chưa tải được. Cậu vẫn xem và chọn quán ở danh sách bên dưới nhé.
        </div>
      )}
      <header className="food-map-header">
        <Link href="/" aria-label="Về trang chọn bữa trưa">
          <ArrowLeft size={19} />
        </Link>
        <div>
          <small>BẾP TRƯA · MỸ ĐÌNH</small>
          <strong>Bản đồ ăn trưa</strong>
        </div>
        <span className="food-map-header-mark" aria-hidden="true">✳</span>
      </header>
      <button className="food-map-reset" onClick={resetView} aria-label="Xem toàn bộ bản đồ">
        <LocateFixed size={19} />
      </button>
      {editorAvailable && <button className="food-map-edit-control" onClick={() => { if (!editor) setLoginOpen(true); else { setPlacing(true); setExpanded(false); setSelectedPoi(null); setSelectedName(null); } }} aria-label={editor ? "Thêm điểm ăn uống" : "Đăng nhập để biên tập"}>
        {editor ? <PlusCircle size={18} /> : <Pencil size={18} />}
        <span>{editor ? "Thêm điểm" : "Biên tập"}</span>
      </button>}
      {placing && <div className="food-map-pick-hint" role="status">Chạm bản đồ để đặt ghim cho chỗ cậu muốn thêm.</div>}
      <div className="food-map-credit">
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>
        {" · "}<a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>
        {" / "}<a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a>
      </div>
      <motion.section
        className="food-map-sheet"
        aria-label="Danh sách quán ăn"
        animate={{ height: expanded ? "min(74dvh, 760px)" : "min(36dvh, 330px)" }}
        transition={{ duration: reduced ? 0 : 0.32, ease: "easeOut" }}
      >
        <motion.button
          className="food-map-handle"
          aria-label={expanded ? "Thu gọn danh sách" : "Mở rộng danh sách"}
          onClick={() => setExpanded(!expanded)}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.1}
          onDragEnd={(_, info) => {
            if (info.offset.y < -40) setExpanded(true);
            if (info.offset.y > 40) setExpanded(false);
          }}
        >
          <span />
          {expanded ? <Minus size={16} /> : <Plus size={16} />}
        </motion.button>
        <div className="food-map-sheet-scroll">
          {editingPoi ? <MapEditor key={editingPoi.id} poi={editingPoi} onSave={savePoi} onCancel={() => setEditingPoi(null)} /> : loginOpen ? (
            <div className="map-editor-login">
              <button className="food-map-text-back" onClick={() => setLoginOpen(false)}><ArrowLeft size={16} /> Quay lại</button>
              <h1>Chỗ biên tập</h1>
              <p className="food-map-intro">Chỉ tớ có mật khẩu để thêm ảnh, ghi chú và thực đơn.</p>
              <form onSubmit={(event) => { event.preventDefault(); login(); }}>
                <label>Mật khẩu<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label>
                {loginError && <p className="map-editor-error" role="alert">{loginError}</p>}
                <button className="food-map-select" type="submit">Vào biên tập <ArrowRight size={18} /></button>
              </form>
            </div>
          ) : selectedPoi ? (
            <div className="food-map-poi-detail">
              <button className="food-map-text-back" onClick={() => setSelectedPoi(null)}><ArrowLeft size={16} /> Quay lại danh sách</button>
              <small className="food-map-overline">ĐIỂM TỚ ĐÃ GHI LẠI</small>
              <h1>{poiCategory(selectedPoi.category).icon} {selectedPoi.name}</h1>
              <p className="food-map-poi-category">{poiCategory(selectedPoi.category).label}</p>
              {selectedPoi.images.length > 0 && <div className="food-map-poi-images">{selectedPoi.images.map((url) => <Image key={url} src={url} alt={`Ảnh tại ${selectedPoi.name}`} width={280} height={190} />)}</div>}
              {selectedPoi.rating && <p><strong>Đánh giá của tớ:</strong> {selectedPoi.rating}/5</p>}
              {selectedPoi.note && <p>{selectedPoi.note}</p>}
              {selectedPoi.suggestion && <p><strong>Gợi ý gọi món</strong><br />{selectedPoi.suggestion}</p>}
              {selectedPoi.review && <p><strong>Cảm nhận</strong><br />{selectedPoi.review}</p>}
              {selectedPoi.dishes && <p><strong>Thực đơn / món nên thử</strong><br />{selectedPoi.dishes}</p>}
              {editor && <button className="food-map-select" onClick={() => setEditingPoi(selectedPoi)}>Sửa điểm này <Pencil size={18} /></button>}
            </div>
          ) : selected && selectedMenu ? (
            <>
              <button className="food-map-text-back" onClick={() => setSelectedName(null)}>
                <ArrowLeft size={16} /> Các quán trong tòa
              </button>
              <div className="food-map-selected-head">
                <div>
                  <small>{selected.building} {selected.floor ? `· ${selected.floor}` : ""}</small>
                  <h1>{selected.name}</h1>
                  <p>{selected.description}</p>
                </div>
                <Image src={`/dishes/${selected.photo}.webp`} width={112} height={112} alt={`Ảnh minh họa món ăn ở ${selected.name}`} />
              </div>
              <small className="food-map-photo-note">Ảnh minh họa món ăn, không phải ảnh chụp tại quán.</small>
              <div className="food-map-combos">
                <h2>Hai kiểu ăn trưa</h2>
                {[selectedMenu.light, selectedMenu.combo]
                  .filter((combo): combo is NonNullable<typeof combo> => !!combo)
                  .map((combo) => (
                    <p key={combo.name}><strong>{combo.name}</strong><span>{combo.ids.map((id) => selectedMenu.items.find((item) => item.id === id)?.name).filter(Boolean).join(" · ")}</span></p>
                  ))}
              </div>
              <details className="food-map-dishes">
                <summary>Xem các món đã tìm được</summary>
                <p className="food-map-source-note">{selectedMenu.status === "historical" ? "Thực đơn từng được ghi nhận; cậu hỏi lại quán khi đến nhé." : "Món có trong nguồn đã tìm được; quán có thể đổi thực đơn."}</p>
                {selectedMenu.items.filter((item) => item.evidence !== "unverified").slice(0, 10).map((item) => (
                  <div className="food-map-dish" key={item.id}>
                    <Image src={item.image} width={58} height={58} alt={`Ảnh minh họa ${item.name}`} />
                    <span><strong>{item.name}</strong><small>{item.description}</small></span>
                  </div>
                ))}
              </details>
              <Link className="food-map-select" href={`/?place=${encodeURIComponent(selected.name)}`}>
                Chọn quán này <ArrowRight size={18} />
              </Link>
            </>
          ) : (
            <>
              <small className="food-map-overline">TỪ TÒA TASCO SANG LANDMARK</small>
              <h1>Trưa nay ghé đâu?</h1>
              <p className="food-map-intro">Mấy quán tớ đã chọn sẵn. Chạm tòa nhà trên bản đồ, hoặc xem nhanh ở đây.</p>
              {buildings.map((building) => (
                <div className="food-map-building" key={building.id}>
                  <button
                    className="food-map-building-title"
                    onClick={() => {
                      setActiveBuilding(building.id);
                      setExpanded(true);
                    }}
                  >
                    <MapPin size={17} />
                    <strong>{building.name}</strong>
                    <span>{building.restaurantNames.length} quán</span>
                  </button>
                  {restaurants.filter((restaurant) => restaurant.building === building.name).map((restaurant) => (
                    <button
                      className="food-map-list-item"
                      key={restaurant.name}
                      onClick={() => showRestaurant(restaurant.name)}
                    >
                      <Image src={`/dishes/${restaurant.photo}.webp`} width={54} height={54} alt="" />
                      <span><strong>{restaurant.name}</strong><small>{restaurant.floor || restaurant.location}</small></span>
                      <ArrowRight size={17} />
                    </button>
                  ))}
                </div>
              ))}
              {pois.length > 0 && <div className="food-map-building"><h2 className="food-map-poi-heading">Tớ đã ghi thêm</h2>{pois.map((poi) => <button key={poi.id} className="food-map-list-item" onClick={() => { setSelectedPoi(poi); setExpanded(true); }}><span className="food-map-poi-icon" aria-hidden="true">{poiCategory(poi.category).icon}</span><span><strong>{poi.name}</strong><small>{poi.note || "Một điểm ăn uống quanh đây"}</small></span><ArrowRight size={17} /></button>)}</div>}
              {poiError && <p className="food-map-source-note" role="status">{poiError}</p>}
              <p className="food-map-source-note">Các ghim đặt theo tòa nhà; vị trí từng cửa hàng bên trong không được suy đoán.</p>
            </>
          )}
        </div>
      </motion.section>
    </main>
  );
}
