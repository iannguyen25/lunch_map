"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, Camera, Save } from "lucide-react";
import { poiCategories, type CommunityPoi, type PoiCategoryId } from "../../lib/community-pois";

type Props = {
  poi: CommunityPoi;
  onSave: (poi: CommunityPoi) => Promise<void>;
  onCancel: () => void;
};

export function MapEditor({ poi, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState(poi);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function change<K extends keyof CommunityPoi>(key: K, value: CommunityPoi[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setError("");
    setSaving(true);
    try {
      const form = new FormData();
      form.set("image", file);
      const response = await fetch("/api/map-photo", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Chưa tải ảnh lên được.");
      setDraft((current) => ({ ...current, images: [...current.images, data.url] }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chưa tải ảnh lên được.");
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    setError("");
    if (!draft.name.trim()) return setError("Cậu đặt tên cho điểm này nhé.");
    setSaving(true);
    try {
      await onSave(draft);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chưa lưu được.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="map-editor" aria-label="Biên tập điểm ăn uống">
      <button type="button" className="food-map-text-back" onClick={onCancel}><ArrowLeft size={16} /> Quay lại bản đồ</button>
      <h1>Ghi lại chỗ này</h1>
      <p className="food-map-intro">Lưu xong là mọi người mở bản đồ đều thấy.</p>
      <fieldset className="map-editor-categories">
        <legend>Loại quán</legend>
        {poiCategories.map((category) => (
          <button type="button" key={category.id} className={(draft.category ?? "quan-an") === category.id ? "is-active" : ""} aria-pressed={(draft.category ?? "quan-an") === category.id} onClick={() => change("category", category.id as PoiCategoryId)}>
            <span aria-hidden="true">{category.icon}</span> {category.label}
          </button>
        ))}
      </fieldset>
      <label>Tên quán hoặc địa điểm<input value={draft.name} maxLength={80} onChange={(event) => change("name", event.target.value)} /></label>
      <label>Ghi chú ngắn<textarea value={draft.note} maxLength={1200} onChange={(event) => change("note", event.target.value)} placeholder="Ở đâu, ăn gì, vị thế nào?" /></label>
      <label>Gợi ý gọi món<textarea value={draft.suggestion} maxLength={1200} onChange={(event) => change("suggestion", event.target.value)} placeholder="Hai người đi ăn trưa nên gọi gì?" /></label>
      <label>Đánh giá của tớ<textarea value={draft.review} maxLength={1200} onChange={(event) => change("review", event.target.value)} placeholder="Điểm cậu thích hoặc muốn lưu ý" /></label>
      <label>Điểm đánh giá<select value={draft.rating ?? ""} onChange={(event) => change("rating", event.target.value ? Number(event.target.value) : null)}>
        <option value="">Chưa đánh giá</option>
        {[1, 2, 3, 4, 5].map((number) => <option value={number} key={number}>{number}/5</option>)}
      </select></label>
      <label>Thực đơn hoặc món nên thử<textarea value={draft.dishes} maxLength={1200} onChange={(event) => change("dishes", event.target.value)} placeholder="Mỗi món một dòng; ghi đúng theo thực đơn cậu đã xem" /></label>
      {draft.images.length > 0 && <div className="map-editor-images">{draft.images.map((url) => <div key={url}><Image src={url} alt={`Ảnh ${draft.name || "điểm ăn uống"}`} width={92} height={92} /><button type="button" onClick={() => change("images", draft.images.filter((image) => image !== url))} aria-label="Gỡ ảnh">×</button></div>)}</div>}
      <label className="map-editor-upload"><Camera size={18} /> Thêm ảnh món hoặc thực đơn<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event.target.files?.[0])} disabled={saving || draft.images.length >= 8} /></label>
      {error && <p className="map-editor-error" role="alert">{error}</p>}
      <button type="button" className="food-map-select" onClick={save} disabled={saving}><span>{saving ? "Đang lưu…" : "Lưu và hiện cho mọi người"}</span><Save size={18} /></button>
    </div>
  );
}
