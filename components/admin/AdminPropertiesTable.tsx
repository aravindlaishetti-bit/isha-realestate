"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import type { AdminPropertyRow } from "@/lib/types/admin";
import { formatDate, formatINR, statusLabel } from "@/lib/utils";

type StatusFilter = "all" | "published" | "draft";
type AvailFilter = "all" | "available" | "coming-soon" | "sold";

export function AdminPropertiesTable({
  initialProperties,
}: {
  initialProperties: AdminPropertyRow[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialProperties);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [availFilter, setAvailFilter] = useState<AvailFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminPropertyRow | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((p) => {
      if (statusFilter !== "all" && p.publication_status !== statusFilter) return false;
      if (availFilter !== "all" && p.availability_status !== availFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.location} ${p.land_type} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, statusFilter, availFilter]);

  const patchRow = async (id: string, patch: Record<string, unknown>, successText: string) => {
    setBusyId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setNotice({ type: "err", text: json.error || "Update failed." });
        return;
      }
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...(patch as Partial<AdminPropertyRow>) } : r)));
      setNotice({ type: "ok", text: successText });
      startTransition(() => router.refresh());
    } catch {
      setNotice({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusyId(null);
    }
  };

  const deleteRow = async (row: AdminPropertyRow) => {
    setBusyId(row.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/properties/${row.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setNotice({ type: "err", text: json.error || "Could not delete property." });
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setConfirmDelete(null);
      setNotice({ type: "ok", text: `"${row.title}" was deleted.` });
      startTransition(() => router.refresh());
    } catch {
      setNotice({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div className={`p-4 border text-[0.86rem] ${notice.type === "ok" ? "bg-gold-soft/50 border-gold/30 text-navy" : "bg-white border-error/30 text-error"}`} role="status">
          {notice.text}
        </div>
      )}

      <div className="bg-white border border-line p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-end">
        <div className="flex-1">
          <label htmlFor="prop-search" className="field-label">Search properties</label>
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="prop-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, location, type or slug..."
              className="field-input !pl-10"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-3">
          <div>
            <label htmlFor="prop-status-filter" className="field-label">Publication</label>
            <select id="prop-status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} className="field-input field-select !w-full sm:!w-40">
              <option value="all">All</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div>
            <label htmlFor="prop-avail-filter" className="field-label">Availability</label>
            <select id="prop-avail-filter" value={availFilter} onChange={(e) => setAvailFilter(e.target.value as AvailFilter)} className="field-input field-select !w-full sm:!w-44">
              <option value="all">All</option>
              <option value="available">Available</option>
              <option value="coming-soon">Coming Soon</option>
              <option value="sold">Sold</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full min-w-[920px] text-left">
          <thead>
            <tr className="border-b border-line bg-surface/70 text-[0.66rem] font-semibold tracking-[0.14em] uppercase text-muted">
              <th className="px-5 py-4">Property</th>
              <th className="px-4 py-4">Location</th>
              <th className="px-4 py-4">Price</th>
              <th className="px-4 py-4">Availability</th>
              <th className="px-4 py-4">Publication</th>
              <th className="px-4 py-4">Updated</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center text-[0.92rem] text-muted">
                  {rows.length === 0
                    ? "No properties yet. Add your first property to publish it on the website."
                    : "No properties match your search/filter."}
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const busy = busyId === p.id;
                const priceNum = p.price === null || p.price === undefined || p.price === "" ? null : Number(p.price);
                return (
                  <tr key={p.id} className="hover:bg-surface/40 align-top">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="w-14 h-14 bg-surface border border-line shrink-0 overflow-hidden flex items-center justify-center">
                          {p.property_images?.[0]?.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.property_images[0].image_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[0.6rem] text-muted uppercase tracking-wider">No img</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[0.9rem] font-medium text-charcoal leading-snug">{p.title}</p>
                          <p className="text-[0.74rem] text-muted mt-1">{p.land_type} · /{p.slug}</p>
                          {p.featured && <span className="inline-block mt-2 text-[0.62rem] font-semibold tracking-[0.1em] uppercase text-gold-text">Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[0.84rem] text-muted">{p.location}</td>
                    <td className="px-4 py-4 text-[0.84rem] text-charcoal whitespace-nowrap">
                      {priceNum !== null && Number.isFinite(priceNum) ? formatINR(priceNum) : <span className="text-muted">On enquiry</span>}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2.5 py-1 border text-[0.64rem] font-semibold tracking-[0.08em] uppercase ${
                        p.availability_status === "sold"
                          ? "bg-charcoal/5 border-charcoal/20 text-charcoal"
                          : p.availability_status === "coming-soon"
                            ? "bg-gold-soft border-gold/30 text-navy"
                            : "bg-green-50 border-green-200 text-green-800"
                      }`}>
                        {statusLabel(p.availability_status)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2.5 py-1 border text-[0.64rem] font-semibold tracking-[0.08em] uppercase ${p.publication_status === "published" ? "bg-navy/5 border-navy/20 text-navy" : "bg-surface border-line text-muted"}`}>
                        {statusLabel(p.publication_status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-[0.78rem] text-muted whitespace-nowrap">{formatDate(p.updated_at || p.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => patchRow(p.id, { publication_status: p.publication_status === "published" ? "draft" : "published" }, p.publication_status === "published" ? "Property unpublished." : "Property published.")}
                          className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-line text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-navy hover:border-navy disabled:opacity-50"
                          title={p.publication_status === "published" ? "Unpublish" : "Publish"}
                        >
                          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : p.publication_status === "published" ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {p.publication_status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => patchRow(p.id, { availability_status: p.availability_status === "sold" ? "available" : "sold" }, p.availability_status === "sold" ? "Marked as available." : "Marked as sold.")}
                          className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-line text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-charcoal hover:border-charcoal disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {p.availability_status === "sold" ? "Mark Available" : "Mark Sold"}
                        </button>
                        <Link href={`/admin/properties/${p.id}/edit`} className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-line text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-navy hover:border-navy">
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </Link>
                        {p.publication_status === "published" && (
                          <Link href={`/properties/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 px-2.5 py-2 border border-line text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-muted hover:text-navy hover:border-navy">
                            <ArrowUpRight className="w-3.5 h-3.5" /> View
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDelete(p)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-error/20 text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-error hover:bg-error/5 disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[0.78rem] text-muted">Showing {filtered.length} of {rows.length} properties.</p>

      {confirmDelete && (
        <div className="fixed inset-0 z-[100] bg-charcoal/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Confirm delete">
          <div className="bg-white border border-line max-w-lg w-full p-6 sm:p-8 shadow-xl">
            <h2 className="font-serif-display text-3xl text-charcoal">Delete property?</h2>
            <p className="mt-4 text-[0.92rem] leading-[1.8] text-muted">
              This will permanently delete <span className="font-medium text-charcoal">&ldquo;{confirmDelete.title}&rdquo;</span> and its image records. This action cannot be undone.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={busyId === confirmDelete.id}
                onClick={() => deleteRow(confirmDelete)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-error text-white text-[0.76rem] font-semibold tracking-[0.1em] uppercase hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === confirmDelete.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete Property
              </button>
              <button type="button" onClick={() => setConfirmDelete(null)} className="btn-outline">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
