"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, Loader2, MessageCircle, Search, Trash2 } from "lucide-react";
import type { SiteVisitRow } from "@/lib/types/admin";
import { buildCustomerWhatsAppLink } from "@/lib/whatsapp";
import { formatDate, formatDateTime, statusLabel } from "@/lib/utils";
import { ConfirmDialog, DetailModal, StatusBadge } from "@/components/admin/AdminUi";

const STATUS_OPTIONS = ["new", "confirmed", "completed", "cancelled"] as const;

export function AdminSiteVisitsManager({ initialRows }: { initialRows: SiteVisitRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<SiteVisitRow | null>(null);
  const [editStatus, setEditStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<SiteVisitRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && (r.status || "new").toLowerCase() !== statusFilter) return false;
      if (q) {
        const hay = `${r.customer_name} ${r.phone} ${r.email ?? ""} ${r.property ?? ""} ${r.preferred_date ?? ""} ${r.message ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, statusFilter]);

  const openDetails = (row: SiteVisitRow) => {
    setSelected(row);
    setEditStatus((row.status || "new").toLowerCase());
    setNotes(row.admin_notes || "");
    setFeedback(null);
  };

  const updateRow = async (row: SiteVisitRow, statusValue: string, notesValue?: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/site-visits/${encodeURIComponent(row.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          notesValue !== undefined ? { status: statusValue, admin_notes: notesValue } : { status: statusValue }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not update request." });
        return;
      }
      const updatedNotes = notesValue !== undefined ? notesValue || null : row.admin_notes ?? null;
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, status: statusValue, admin_notes: updatedNotes } : r))
      );
      setSelected((prev) =>
        prev && prev.id === row.id ? { ...prev, status: statusValue, admin_notes: updatedNotes } : prev
      );
      if (notesValue !== undefined) setEditStatus(statusValue);
      setFeedback({ ok: true, text: "Saved." });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const removeRow = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/site-visits/${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not delete request." });
        setDeleting(null);
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== deleting.id));
      if (selected?.id === deleting.id) setSelected(null);
      setDeleting(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && !selected && (
        <div className={`p-4 border text-[0.86rem] ${feedback.ok ? "bg-gold-soft/50 border-gold/30 text-navy" : "bg-white border-error/30 text-error"}`} role="status">
          {feedback.text}
        </div>
      )}

      <div className="bg-white border border-line p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-4">
        <div>
          <label htmlFor="sv-search" className="field-label">Search site visits</label>
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input id="sv-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, phone, property, date..." className="field-input !pl-10" />
          </div>
        </div>
        <div>
          <label htmlFor="sv-status" className="field-label">Status</label>
          <select id="sv-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="field-input field-select">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-line bg-surface/70 text-[0.66rem] font-semibold tracking-[0.14em] uppercase text-muted">
              <th className="px-5 py-4">Visitor</th>
              <th className="px-4 py-4">Property / Location</th>
              <th className="px-4 py-4">Preferred Date &amp; Time</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Requested</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center text-[0.92rem] text-muted">
                  {rows.length === 0 ? "No site visit requests yet." : "No site visit requests match your filters."}
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const waLink = buildCustomerWhatsAppLink(
                  r.phone,
                  `Hi ${r.customer_name}, this is ISHA REALESTATE regarding your site visit request${r.property ? ` for ${r.property}` : ""}${r.preferred_date ? ` on ${r.preferred_date}` : ""}.`
                );
                return (
                  <tr key={r.id} className="hover:bg-surface/40 align-top">
                    <td className="px-5 py-4">
                      <p className="text-[0.92rem] font-medium text-charcoal">{r.customer_name}</p>
                      <p className="text-[0.8rem] text-muted mt-1">{r.phone}</p>
                      {r.email && <p className="text-[0.75rem] text-muted mt-0.5 break-all">{r.email}</p>}
                    </td>
                    <td className="px-4 py-4 text-[0.86rem] text-charcoal max-w-xs">{r.property || <span className="text-muted">General enquiry</span>}</td>
                    <td className="px-4 py-4">
                      <p className="text-[0.86rem] text-charcoal">{r.preferred_date ? formatDate(r.preferred_date) : "Flexible"}</p>
                      {r.preferred_time && <p className="text-[0.76rem] text-muted mt-1">{r.preferred_time}</p>}
                    </td>
                    <td className="px-4 py-4">
                      <select
                        aria-label={`Status for ${r.customer_name}`}
                        value={STATUS_OPTIONS.includes((r.status || "new").toLowerCase() as (typeof STATUS_OPTIONS)[number]) ? (r.status || "new").toLowerCase() : "new"}
                        onChange={(e) => updateRow(r, e.target.value)}
                        disabled={saving}
                        className="field-input field-select !py-2 !px-3 !text-[0.75rem] !w-36"
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-[0.78rem] text-muted whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => openDetails(r)} className="inline-flex items-center gap-1.5 px-3 py-2 border border-line text-[0.68rem] font-semibold tracking-[0.06em] uppercase text-navy hover:border-navy">
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        {waLink && (
                          <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] text-white text-[0.68rem] font-semibold tracking-[0.06em] uppercase hover:bg-[#1ebe5b]">
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                        <button type="button" onClick={() => setDeleting(r)} className="p-2 border border-error/20 text-error hover:bg-error/5" aria-label={`Delete site visit from ${r.customer_name}`}>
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

      {selected && (
        <DetailModal title={`Visit request: ${selected.customer_name}`} onClose={() => setSelected(null)}>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={editStatus} />
              <span className="text-[0.8rem] text-muted">Submitted {formatDateTime(selected.created_at)}</span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[0.88rem] bg-surface border border-line p-5">
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Phone</dt>
                <dd className="text-charcoal mt-1">{selected.phone}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Email</dt>
                <dd className="text-charcoal mt-1 break-all">{selected.email || "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Property / Location</dt>
                <dd className="text-charcoal mt-1">{selected.property || "Not specified"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Preferred Date</dt>
                <dd className="text-charcoal mt-1">{selected.preferred_date || "Not specified"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Preferred Time</dt>
                <dd className="text-charcoal mt-1">{selected.preferred_time || "Not specified"}</dd>
              </div>
            </dl>

            {selected.message && (
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted mb-2">Customer Message</p>
                <div className="p-4 bg-surface border border-line text-[0.9rem] leading-[1.85] text-charcoal whitespace-pre-wrap">{selected.message}</div>
              </div>
            )}

            <div>
              <label htmlFor="sv-detail-status" className="field-label">Status</label>
              <select id="sv-detail-status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="field-input field-select">
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="sv-detail-notes" className="field-label">Internal Notes (admin-only)</label>
              <textarea id="sv-detail-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="field-input min-h-[110px] resize-y" placeholder="Confirmation notes, meeting point, assigned staff..." />
            </div>

            {feedback && (
              <p className={`text-[0.84rem] ${feedback.ok ? "text-navy" : "text-error"}`}>{feedback.text}</p>
            )}

            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={saving} onClick={() => updateRow(selected, editStatus, notes)} className="btn-primary">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
              {buildCustomerWhatsAppLink(selected.phone, `Hi ${selected.customer_name}, confirming your site visit request${selected.property ? ` for ${selected.property}` : ""} with ISHA REALESTATE.`) && (
                <a
                  href={buildCustomerWhatsAppLink(selected.phone, `Hi ${selected.customer_name}, confirming your site visit request${selected.property ? ` for ${selected.property}` : ""} with ISHA REALESTATE.`) || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Contact
                </a>
              )}
            </div>
          </div>
        </DetailModal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this site visit request?"
          description={`Remove the site visit request from ${deleting.customer_name}?`}
          busy={busy}
          onConfirm={removeRow}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
