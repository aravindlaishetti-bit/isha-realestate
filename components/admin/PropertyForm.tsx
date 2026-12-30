"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { LAND_TYPES } from "@/lib/constants";
import { isValidSlug, slugify } from "@/lib/utils";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_PROPERTY_IMAGES,
} from "@/lib/security/file-validation";
import type { AdminPropertyImageRow, AdminPropertyRow } from "@/lib/types/admin";

interface ImageItem {
  id?: string;
  image_url: string;
  storage_path?: string | null;
  alt_text?: string | null;
  sort_order: number;
  /** Local-only preview file waiting to be uploaded after property creation. */
  pendingFile?: File;
}

interface FormState {
  title: string;
  slug: string;
  description: string;
  location: string;
  address: string;
  price: string;
  land_size: string;
  land_type: string;
  availability_status: "available" | "coming-soon" | "sold";
  publication_status: "draft" | "published";
  featured: boolean;
  highlightsText: string;
}

function toFormState(initial?: AdminPropertyRow): FormState {
  const availability =
    initial?.availability_status === "sold"
      ? "sold"
      : initial?.availability_status === "coming-soon"
        ? "coming-soon"
        : "available";
  return {
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    location: initial?.location ?? "",
    address: initial?.address ?? "",
    price:
      initial?.price === null || initial?.price === undefined || initial?.price === ""
        ? ""
        : String(initial.price),
    land_size: initial?.land_size ?? "",
    land_type: initial?.land_type || "Open Land",
    availability_status: availability,
    publication_status: initial?.publication_status === "published" ? "published" : "draft",
    featured: Boolean(initial?.featured),
    highlightsText: Array.isArray(initial?.highlights) ? initial.highlights.join("\n") : "",
  };
}

function toImageItems(rows: AdminPropertyImageRow[] = []): ImageItem[] {
  return [...rows]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((r, i) => ({
      id: r.id,
      image_url: r.image_url,
      storage_path: r.storage_path,
      alt_text: r.alt_text,
      sort_order: i,
    }));
}

export function PropertyForm({
  mode,
  propertyId,
  initial,
  initialImages = [],
  initialNotice,
}: {
  mode: "create" | "edit";
  propertyId?: string;
  initial?: AdminPropertyRow;
  initialImages?: AdminPropertyImageRow[];
  initialNotice?: string | null;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [images, setImages] = useState<ImageItem[]>(() => toImageItems(initialImages));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(initialNotice ?? null);

  const isEdit = mode === "edit" && Boolean(propertyId);

  useEffect(() => {
    return () => {
      // Revoke blob URLs when unmounting to avoid memory leaks.
      images.forEach((img) => {
        if (img.image_url.startsWith("blob:")) URL.revokeObjectURL(img.image_url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const payload = useMemo(() => {
    const highlights = form.highlightsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30);
    return {
      title: form.title.trim(),
      slug: slugify(form.slug || form.title),
      description: form.description.trim(),
      location: form.location.trim(),
      address: form.address.trim() || null,
      price: form.price.trim() === "" ? null : Number(form.price.replace(/,/g, "")),
      land_size: form.land_size.trim() || null,
      land_type: form.land_type,
      availability_status: form.availability_status,
      publication_status: form.publication_status,
      featured: form.featured,
      highlights,
    };
  }, [form]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (payload.title.length < 2) errs.title = "Title must be at least 2 characters.";
    if (!isValidSlug(payload.slug))
      errs.slug = "Slug must contain only lowercase letters, numbers and hyphens.";
    if (payload.location.length < 2) errs.location = "Location is required.";
    if (!payload.land_type) errs.land_type = "Land type is required.";
    if (form.price.trim() !== "") {
      const n = Number(form.price.replace(/,/g, ""));
      if (!Number.isFinite(n) || n < 0) errs.price = "Price must be a valid non-negative number.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  /** Upload one file to Supabase Storage through our server validation route. */
  const uploadSingleFile = async (file: File, targetPropertyId: string) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("propertyId", targetPropertyId);
    const res = await fetch("/api/admin/properties/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || "Image upload failed.");
    }
    return {
      image_url: String(json.image_url),
      storage_path: String(json.storage_path),
    };
  };

  const attachImageRecord = async (
    targetPropertyId: string,
    item: { image_url: string; storage_path?: string | null; alt_text?: string | null },
    sortOrder: number
  ) => {
    const res = await fetch(`/api/admin/properties/${targetPropertyId}/images`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: item.image_url,
        storage_path: item.storage_path ?? null,
        alt_text: item.alt_text ?? form.title ?? null,
        sort_order: sortOrder,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || "Could not save image record.");
    }
    return String(json.id);
  };

  const saveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);
    setNotice(null);
    if (!validate()) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEdit ? `/api/admin/properties/${propertyId}` : "/api/admin/properties";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        if (json.errors && typeof json.errors === "object") setFieldErrors(json.errors);
        setError(json.error || "Could not save property.");
        return;
      }

      if (isEdit && propertyId) {
        // Also persist any pending local items (if user added while editing after failed upload).
        const pendingItems = images.filter((img) => img.pendingFile);
        if (pendingItems.length > 0) {
          let completed = 0;
          for (const item of pendingItems) {
            if (!item.pendingFile) continue;
            const uploaded = await uploadSingleFile(item.pendingFile, propertyId);
            await attachImageRecord(propertyId, uploaded, images.indexOf(item));
            completed += 1;
          }
          if (completed > 0) {
            router.push(`/admin/properties/${propertyId}/edit?saved=1`);
            router.refresh();
            return;
          }
        }
        setNotice("Property saved successfully.");
        router.refresh();
      } else {
        const newId = String(json.id);
        let imageWarning = false;
        for (let i = 0; i < images.length; i++) {
          const item = images[i];
          try {
            if (item.pendingFile) {
              const uploaded = await uploadSingleFile(item.pendingFile, newId);
              await attachImageRecord(newId, uploaded, i);
            } else {
              await attachImageRecord(newId, item, i);
            }
          } catch {
            imageWarning = true;
          }
        }
        const params = new URLSearchParams();
        params.set("saved", "1");
        if (imageWarning) params.set("imageWarning", "1");
        router.push(`/admin/properties/${newId}/edit?${params.toString()}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error while saving. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setNotice(null);

    const selected = Array.from(files);
    if (images.length + selected.length > MAX_PROPERTY_IMAGES) {
      setError(`You can add up to ${MAX_PROPERTY_IMAGES} images per property.`);
      return;
    }
    for (const file of selected) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        setError(`"${file.name}" is not a supported image type. Use JPG, PNG, WEBP, or AVIF.`);
        return;
      }
      if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
        setError(`"${file.name}" must be 5 MB or smaller.`);
        return;
      }
    }

    if (!isEdit || !propertyId) {
      // Queue files locally with previews; uploaded securely right after property creation.
      const additions: ImageItem[] = selected.map((file, i) => ({
        image_url: URL.createObjectURL(file),
        alt_text: form.title || null,
        sort_order: images.length + i,
        pendingFile: file,
      }));
      setImages((prev) => [...prev, ...additions].map((it, idx) => ({ ...it, sort_order: idx })));
      setNotice(`${selected.length} photo(s) selected. They will upload when you click "Create Property".`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      let nextItems = [...images];
      for (let i = 0; i < selected.length; i++) {
        setUploadProgress(`Uploading ${i + 1} of ${selected.length}...`);
        const file = selected[i];
        const uploaded = await uploadSingleFile(file, propertyId);
        const id = await attachImageRecord(propertyId, uploaded, nextItems.length);
        nextItems = [
          ...nextItems,
          {
            id,
            image_url: uploaded.image_url,
            storage_path: uploaded.storage_path,
            alt_text: form.title || null,
            sort_order: nextItems.length,
          },
        ];
        setImages(nextItems);
      }
      setNotice(`${selected.length} image${selected.length === 1 ? "" : "s"} uploaded.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };


  const removeImage = async (index: number) => {
    const img = images[index];
    setError(null);
    if (img.image_url.startsWith("blob:")) URL.revokeObjectURL(img.image_url);

    if (isEdit && propertyId && img.id) {
      setDeletingImageId(img.id);
      try {
        const res = await fetch(
          `/api/admin/properties/${propertyId}/images?imageId=${encodeURIComponent(img.id)}`,
          { method: "DELETE" }
        );
        const json = await res.json();
        if (!res.ok || !json.ok) {
          setError(json.error || "Could not remove image.");
          return;
        }
      } catch {
        setError("Network error while removing image.");
        return;
      } finally {
        setDeletingImageId(null);
      }
    }
    setImages((prev) =>
      prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, sort_order: i }))
    );
  };

  const moveImage = async (index: number, dir: -1 | 1) => {
    const next = [...images];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    const reindexed = next.map((it, i) => ({ ...it, sort_order: i }));
    setImages(reindexed);

    if (isEdit && propertyId && reindexed.every((it) => it.id)) {
      try {
        await fetch(`/api/admin/properties/${propertyId}/images`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            updates: reindexed.map((it, i) => ({ id: it.id as string, sort_order: i })),
          }),
        });
      } catch {
        // Non-blocking; user can also click Save Changes.
      }
    }
  };

  return (
    <form onSubmit={saveProperty} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-2 text-[0.78rem] font-semibold tracking-[0.1em] uppercase text-navy hover:text-gold-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Properties
        </Link>
        {isEdit && initial?.slug && initial.publication_status === "published" && (
          <Link
            href={`/properties/${initial.slug}`}
            target="_blank"
            className="inline-flex items-center gap-2 text-[0.78rem] font-semibold tracking-[0.1em] uppercase text-muted hover:text-navy transition-colors"
          >
            View public page <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {error && (
        <div
          className="flex items-start gap-2.5 p-4 border border-error/30 bg-white text-[0.88rem] leading-[1.7] text-error"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div
          className="flex items-start gap-2.5 p-4 border border-gold/30 bg-gold-soft/50 text-[0.88rem] leading-[1.7] text-navy"
          role="status"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-gold-text" aria-hidden="true" />
          <p>{notice}</p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-6">
        <div className="space-y-6">
          <section className="bg-white border border-line p-6 sm:p-7">
            <h2 className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-navy mb-6">
              Property Details
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="p-title" className="field-label">
                  Title <span className="text-gold-text">*</span>
                </label>
                <input
                  id="p-title"
                  className="field-input"
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title,
                      slug: !slugTouched ? slugify(title) : prev.slug,
                    }));
                    setFieldErrors((prev) => {
                      if (!prev.title && (slugTouched || !prev.slug)) return prev;
                      const next = { ...prev };
                      delete next.title;
                      if (!slugTouched) delete next.slug;
                      return next;
                    });
                  }}
                  placeholder="e.g. Open Residential Plot near Shadnagar"
                  required
                />
                {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
              </div>

              <div className="grid grid-cols-1 gap-5">
                <div>
                  <label htmlFor="p-location" className="field-label">
                    Location <span className="text-gold-text">*</span>
                  </label>
                  <input
                    id="p-location"
                    className="field-input"
                    value={form.location}
                    onChange={(e) => setField("location", e.target.value)}
                    placeholder="e.g. Shadnagar, Hyderabad"
                    required
                  />
                  {fieldErrors.location && <p className="field-error">{fieldErrors.location}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="p-price" className="field-label">
                    Price (INR){" "}
                    <span className="text-muted normal-case tracking-normal">(optional)</span>
                  </label>
                  <input
                    id="p-price"
                    className="field-input"
                    value={form.price}
                    onChange={(e) => setField("price", e.target.value)}
                    inputMode="numeric"
                    placeholder="e.g. 3500000"
                  />
                  <p className="mt-2 text-[0.72rem] text-muted">
                    Leave blank to show â€œOn enquiryâ€.
                  </p>
                  {fieldErrors.price && <p className="field-error">{fieldErrors.price}</p>}
                </div>
                <div>
                  <label htmlFor="p-size" className="field-label">
                    Land Size
                  </label>
                  <input
                    id="p-size"
                    className="field-input"
                    value={form.land_size}
                    onChange={(e) => setField("land_size", e.target.value)}
                    placeholder="e.g. 200 Sq. Yards"
                  />
                </div>
                <div>
                  <label htmlFor="p-type" className="field-label">
                    Land Type <span className="text-gold-text">*</span>
                  </label>
                  <select
                    id="p-type"
                    className="field-input field-select"
                    value={form.land_type}
                    onChange={(e) => setField("land_type", e.target.value)}
                  >
                    {!LAND_TYPES.includes(form.land_type as (typeof LAND_TYPES)[number]) && (
                      <option value={form.land_type}>{form.land_type}</option>
                    )}
                    {LAND_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="p-description" className="field-label">
                  Description
                </label>
                <textarea
                  id="p-description"
                  className="field-input min-h-[180px] resize-y"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder="Describe the property, surroundings, access, and important details buyers should know."
                />
              </div>
            </div>
          </section>

          <section className="bg-white border border-line p-6 sm:p-7">
            <h2 className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-navy mb-3">
              Property Images
            </h2>
            <p className="mb-6 text-[0.84rem] leading-[1.75] text-muted max-w-2xl">
              Upload clear property photos (JPG, PNG, WEBP or AVIF, max 5 MB each, up to{" "}
              {MAX_PROPERTY_IMAGES} images). The first image is the main listing image. Reorder using
              the arrows.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || saving}
                className="btn-outline disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="w-4 h-4" aria-hidden="true" />
                )}
                {uploading ? uploadProgress || "Uploading..." : "Upload Images"}
              </button>
              <p className="text-[0.78rem] text-muted">
                {isEdit
                  ? "Uploads are validated and saved to Supabase Storage immediately."
                  : "Selected photos are previewed below and uploaded to Supabase Storage when you create the property."}
              </p>
            </div>

            {images.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {images.map((img, index) => (
                  <div
                    key={img.id || `${img.image_url}-${index}`}
                    className="border border-line bg-surface overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.image_url}
                        alt={img.alt_text || "Property image"}
                        className="w-full h-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute top-3 left-3 bg-navy text-white text-[0.6rem] font-semibold tracking-[0.12em] uppercase px-2.5 py-1">
                          Main Image
                        </span>
                      )}
                      {img.pendingFile && (
                        <span className="absolute top-3 right-3 bg-gold text-charcoal text-[0.58rem] font-semibold tracking-[0.1em] uppercase px-2 py-1">
                          Pending Upload
                        </span>
                      )}
                    </div>
                    <div className="p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveImage(index, -1)}
                          disabled={index === 0}
                          className="w-9 h-9 inline-flex items-center justify-center border border-line bg-white text-navy hover:border-navy disabled:opacity-35"
                          aria-label="Move image earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(index, 1)}
                          disabled={index === images.length - 1}
                          className="w-9 h-9 inline-flex items-center justify-center border border-line bg-white text-navy hover:border-navy disabled:opacity-35"
                          aria-label="Move image later"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="text-[0.72rem] text-muted ml-1">#{index + 1}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        disabled={deletingImageId === img.id}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-[0.7rem] font-semibold tracking-[0.08em] uppercase text-error hover:bg-error/5 border border-transparent hover:border-error/20 disabled:opacity-50"
                      >
                        {deletingImageId === img.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 border border-dashed border-line-dark bg-surface p-8 text-center">
                <ImagePlus className="w-8 h-8 text-gold-text mx-auto mb-3" aria-hidden="true" />
                <p className="text-[0.9rem] text-charcoal font-medium">No images added yet</p>
                <p className="mt-1 text-[0.8rem] text-muted">
                  Add photos to make the listing more useful for buyers.
                </p>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white border border-line p-6 sm:p-7">
            <h2 className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-navy mb-6">
              Publishing &amp; Status
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="p-publication" className="field-label">
                  Publication Status
                </label>
                <select
                  id="p-publication"
                  className="field-input field-select"
                  value={form.publication_status}
                  onChange={(e) =>
                    setField("publication_status", e.target.value as "draft" | "published")
                  }
                >
                  <option value="draft">Draft (hidden from public)</option>
                  <option value="published">Published (visible on website)</option>
                </select>
              </div>
              <div>
                <label htmlFor="p-availability" className="field-label">
                  Availability Status
                </label>
                <select
                  id="p-availability"
                  className="field-input field-select"
                  value={form.availability_status}
                  onChange={(e) =>
                    setField(
                      "availability_status",
                      e.target.value as FormState["availability_status"]
                    )
                  }
                >
                  <option value="available">Available</option>
                  <option value="coming-soon">Coming Soon</option>
                  <option value="sold">Sold</option>
                </select>
              </div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setField("featured", e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#173B63]"
                />
                <span>
                  <span className="block text-[0.88rem] font-medium text-charcoal">
                    Feature on homepage
                  </span>
                  <span className="block text-[0.76rem] text-muted mt-1 leading-[1.7]">
                    Featured published properties appear in the home page â€œFeatured Propertiesâ€ section.
                  </span>
                </span>
              </label>
            </div>
          </section>

          <div className="bg-white border border-line p-6 sm:p-7 space-y-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Property"}
            </button>
            <Link href="/admin/properties" className="btn-outline w-full">
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}

