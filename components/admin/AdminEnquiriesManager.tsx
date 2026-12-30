"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Mail,
  MessageCircle,
  Search,
  Trash2,
} from "lucide-react";
import type { EnquiryRow } from "@/lib/types/admin";
import { extractEnquiryAttachments } from "@/lib/data/enquiries";
import { buildCustomerWhatsAppLink } from "@/lib/whatsapp";
import { formatDateTime, statusLabel } from "@/lib/utils";
import { ConfirmDialog, DetailModal, StatusBadge } from "@/components/admin/AdminUi";

const STATUS_OPTIONS = ["new", "contacted", "qualified", "closed"] as const;

export function AdminEnquiriesManager({ initialRows }: { initialRows: EnquiryRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [intentFilter, setIntentFilter] = useState("all");

  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [editStatus, setEditStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<EnquiryRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [imagesLoading, setImagesLoading] = useState(false);

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const s = (r.status || "new").toLowerCase();
      if (statusFilter !== "all" && s !== statusFilter) return false;
      if (intentFilter !== "all" && (r.intent || "").toLowerCase() !== intentFilter) return false;
      if (q) {
        const hay = `${r.name} ${r.phone} ${r.email ?? ""} ${r.location} ${r.land_type} ${r.message ?? ""} ${r.budget ?? ""} ${r.size ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, statusFilter, intentFilter]);

  const openDetails = async (row: EnquiryRow) => {
    setSelected(row);
    setEditStatus((row.status || "new").toLowerCase());
    setNotes(row.admin_notes || "");
    setImageUrls({});
    setImagesLoading(false);
    setFeedback(null);

    const paths = extractEnquiryAttachments(row);
    if (paths.length > 0) {
      setImagesLoading(true);
      try {
        const res = await fetch("/api/admin/enquiries/signed-urls", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paths }),
        });
        const json = await res.json();
        if (json.ok && json.urls) setImageUrls(json.urls as Record<string, string>);
      } catch {
        // Silent; attachments section will show unavailable text.
      } finally {
        setImagesLoading(false);
      }
    }
  };

  const saveRecord = async (overrideStatus?: string) => {
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    const nextStatus = overrideStatus ?? editStatus;
    const id = String(selected.id);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, admin_notes: notes }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not save changes." });
        return;
      }
      setRows((prev) =>
        prev.map((r) =>
          String(r.id) === id ? { ...r, status: nextStatus, admin_notes: notes || null } : r
        )
      );
      setSelected((prev) =>
        prev ? { ...prev, status: nextStatus, admin_notes: notes || null } : null
      );
      setEditStatus(nextStatus);
      setFeedback({ ok: true, text: "Saved." });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (row: EnquiryRow, status: string) => {
    const id = String(row.id);
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not update status." });
        return;
      }
      setRows((prev) => prev.map((r) => (String(r.id) === id ? { ...r, status } : r)));
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Please try again." });
    } finally {
      setBusyId(null);
    }
  };

  const removeRow = async () => {
    if (!deleting) return;
    const id = String(deleting.id);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not delete enquiry." });
        setDeleting(null);
        return;
      }
      setRows((prev) => prev.filter((r) => String(r.id) !== id));
      if (selected && String(selected.id) === id) setSelected(null);
      setDeleting(null);
      setFeedback({ ok: true, text: "Enquiry deleted." });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error while deleting." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`flex items-center gap-2.5 p-4 border text-[0.86rem] ${
            feedback.ok
              ? "bg-gold-soft/50 border-gold/30 text-navy"
              : "bg-white border-error/30 text-error"
          }`}
          role="status"
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-gold-text" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      )}

      <div className="bg-white border border-line p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[1fr_180px_170px] gap-4">
        <div>
          <label htmlFor="enq-search" className="field-label">Search enquiries</label>
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="enq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, email, location, message..."
              className="field-input !pl-10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="enq-status" className="field-label">Status</label>
          <select id="enq-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="field-input field-select">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{statusLabel(s)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="enq-intent" className="field-label">Intent</label>
          <select id="enq-intent" value={intentFilter} onChange={(e) => setIntentFilter(e.target.value)} className="field-input field-select">
            <option value="all">Buy &amp; Sell</option>
            <option value="buy">Buy Land</option>
            <option value="sell">Sell Land</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full min-w-[880px] text-left">
          <thead>
            <tr className="border-b border-line bg-surface/70 text-[0.66rem] font-semibold tracking-[0.14em] uppercase text-muted">
              <th className="px-5 py-4">Customer</th>
              <th className="px-4 py-4">Intent &amp; Land</th>
              <th className="px-4 py-4">Budget / Expected Price</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Received</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center text-[0.92rem] text-muted">
                  {rows.length === 0
                    ? "No enquiries saved yet. Website enquiries will appear here once submitted."
                    : "No enquiries match the selected filters."}
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const id = String(r.id);
                const waLink = r.phone
                  ? buildCustomerWhatsAppLink(
                      r.phone,
                      `Hi ${r.name || ""}, this is ISHA REALESTATE. Thank you for your ${r.intent === "sell" ? "land selling" : "land buying"} enquiry${r.location ? ` for ${r.location}` : ""}.`
                    )
                  : null;
                const isBusy = busyId === id;
                return (
                  <tr key={id} className="hover:bg-surface/40 align-top">
                    <td className="px-5 py-4">
                      <p className="text-[0.92rem] font-medium text-charcoal">{r.name || "—"}</p>
                      <p className="text-[0.8rem] text-muted mt-1">{r.phone || "No phone"}</p>
                      {r.email && <p className="text-[0.75rem] text-muted mt-0.5 break-all">{r.email}</p>}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2 py-0.5 text-[0.62rem] font-semibold tracking-[0.1em] uppercase border ${r.intent === "sell" ? "bg-gold-soft text-navy border-gold/40" : "bg-surface text-navy border-line"}`}>
                        {r.intent === "sell" ? "Selling" : r.intent === "buy" ? "Buying" : r.intent || "General"}
                      </span>
                      <p className="text-[0.84rem] text-charcoal mt-1.5">{r.location || "—"}</p>
                      <p className="text-[0.76rem] text-muted mt-0.5">
                        {[r.land_type, r.size ? `Size: ${r.size}` : null].filter(Boolean).join(" · ")}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-[0.84rem] text-charcoal">
                      {r.budget !== null && r.budget !== undefined && String(r.budget) !== "" ? String(r.budget) : <span className="text-muted">—</span>}
                    </td>
                    <td className="px-4 py-4">
                      <select
                        aria-label={`Status for ${r.name}`}
                        value={STATUS_OPTIONS.includes((r.status || "new").toLowerCase() as (typeof STATUS_OPTIONS)[number]) ? (r.status || "new").toLowerCase() : "new"}
                        disabled={isBusy}
                        onChange={(e) => quickStatus(r, e.target.value)}
                        className="field-input field-select !py-2 !px-3 !text-[0.75rem] !w-36"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{statusLabel(s)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-[0.78rem] text-muted whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(r)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 border border-line text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-navy hover:border-navy"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                        {waLink && (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] text-white text-[0.68rem] font-semibold tracking-[0.06em] uppercase hover:bg-[#1ebe5b]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleting(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 border border-error/20 text-error hover:bg-error/5"
                          aria-label={`Delete enquiry from ${r.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      <p className="text-[0.78rem] text-muted">Showing {filtered.length} of {rows.length} enquiries.</p>

      {selected && (
        <DetailModal
          title={`Enquiry from ${selected.name || "Customer"}`}
          onClose={() => setSelected(null)}
        >
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={editStatus} />
              <span className="text-[0.8rem] text-muted">{formatDateTime(selected.created_at)}</span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-[0.88rem] bg-surface border border-line p-5">
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Name</dt>
                <dd className="text-charcoal mt-1">{selected.name || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Phone</dt>
                <dd className="text-charcoal mt-1">{selected.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Email</dt>
                <dd className="text-charcoal mt-1 break-all">
                  {selected.email ? <a href={`mailto:${selected.email}`} className="text-navy underline">{selected.email}</a> : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Intent</dt>
                <dd className="text-charcoal mt-1">{selected.intent === "sell" ? "Sell Land" : selected.intent === "buy" ? "Buy Land" : selected.intent || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Location</dt>
                <dd className="text-charcoal mt-1">{selected.location || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Land Type</dt>
                <dd className="text-charcoal mt-1">{selected.land_type || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Size</dt>
                <dd className="text-charcoal mt-1">{selected.size !== null && selected.size !== undefined ? String(selected.size) : "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {selected.intent === "sell" ? "Expected Price / Budget" : "Budget"}
                </dt>
                <dd className="text-charcoal mt-1">{selected.budget !== null && selected.budget !== undefined && String(selected.budget) !== "" ? String(selected.budget) : "—"}</dd>
              </div>
            </dl>

            {selected.message && (
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted mb-2">Message / Notes from Customer</p>
                <div className="p-4 bg-surface border border-line text-[0.9rem] leading-[1.85] text-charcoal whitespace-pre-wrap">
                  {selected.message}
                </div>
              </div>
            )}

            {extractEnquiryAttachments(selected).length > 0 && (
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted mb-2">Attached Seller Photos</p>
                {imagesLoading ? (
                  <p className="flex items-center gap-2 text-[0.84rem] text-muted">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading secure image links...
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {extractEnquiryAttachments(selected).map((path) => {
                      const url = imageUrls[path];
                      return url ? (
                        <a key={path} href={url} target="_blank" rel="noopener noreferrer" className="block border border-line bg-white group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="Seller attachment" className="w-full aspect-[4/3] object-cover" />
                          <span className="flex items-center justify-center gap-1 py-2 text-[0.68rem] font-semibold uppercase tracking-wider text-navy">
                            <Download className="w-3 h-3" /> View Full Size
                          </span>
                        </a>
                      ) : (
                        <div key={path} className="aspect-[4/3] border border-line bg-surface flex items-center justify-center text-[0.7rem] text-muted p-2 text-center">
                          Preview unavailable
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="detail-status" className="field-label">Update Status</label>
                <select id="detail-status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="field-input field-select">
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{statusLabel(s)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="detail-notes" className="field-label">Internal Notes (admin-only, never shown publicly)</label>
              <textarea
                id="detail-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="field-input min-h-[120px] resize-y"
                placeholder="Add follow-up notes, call summary, negotiated details..."
              />
            </div>

            {feedback && (
              <p className={`text-[0.84rem] ${feedback.ok ? "text-navy font-medium" : "text-error"}`}>
                {feedback.text}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" disabled={saving} onClick={() => saveRecord()} className="btn-primary">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {saving ? "Saving..." : "Save Status & Notes"}
              </button>
              {selected.phone && (
                <a
                  href={
                    buildCustomerWhatsAppLink(
                      selected.phone,
                      `Hi ${selected.name || ""}, this is ISHA REALESTATE following up on your enquiry${selected.location ? ` about ${selected.location}` : ""}.`
                    ) || "#"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Contact
                </a>
              )}
              {selected.email && (
                <a href={`mailto:${selected.email}`} className="btn-outline">
                  <Mail className="w-4 h-4" /> Email
                </a>
              )}
            </div>
          </div>
        </DetailModal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this enquiry?"
          description={`This will permanently remove the enquiry from ${deleting.name || "this customer"}. This cannot be undone.`}
          busy={busyId === String(deleting.id)}
          onConfirm={removeRow}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
