"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, Loader2, Mail, MessageCircle, Search, Trash2 } from "lucide-react";
import type { ContactMessageRow } from "@/lib/types/admin";
import { buildCustomerWhatsAppLink } from "@/lib/whatsapp";
import { formatDateTime, statusLabel } from "@/lib/utils";
import { ConfirmDialog, DetailModal, StatusBadge } from "@/components/admin/AdminUi";

const STATUS_OPTIONS = ["new", "read", "replied", "closed"] as const;

export function AdminContactManager({ initialRows }: { initialRows: ContactMessageRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<ContactMessageRow | null>(null);
  const [editStatus, setEditStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<ContactMessageRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && (r.status || "new").toLowerCase() !== statusFilter) return false;
      if (q) {
        const hay = `${r.name} ${r.email ?? ""} ${r.phone ?? ""} ${r.subject ?? ""} ${r.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, statusFilter]);

  const openDetails = (row: ContactMessageRow) => {
    setSelected(row);
    setEditStatus((row.status || "new").toLowerCase());
    setNotes(row.admin_notes || "");
    setFeedback(null);
  };

  const saveRecord = async (rowArg?: ContactMessageRow, statusArg?: string) => {
    const target = rowArg ?? selected;
    if (!target) return;
    setSaving(true);
    setFeedback(null);
    const nextStatus = statusArg ?? (rowArg ? (rowArg.status || "new").toLowerCase() : editStatus);
    const nextNotes = rowArg ? target.admin_notes ?? "" : notes;
    try {
      const res = await fetch(`/api/admin/contact-messages/${encodeURIComponent(target.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rowArg ? { status: nextStatus } : { status: nextStatus, admin_notes: nextNotes }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not save changes." });
        return;
      }
      setRows((prev) =>
        prev.map((r) =>
          r.id === target.id ? { ...r, status: nextStatus, admin_notes: nextNotes || null } : r
        )
      );
      if (!rowArg) setSelected((prev) => (prev ? { ...prev, status: nextStatus, admin_notes: nextNotes || null } : null));
      setFeedback({ ok: true, text: rowArg ? "Status updated." : "Saved." });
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
      const res = await fetch(`/api/admin/contact-messages/${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not delete message." });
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
          <label htmlFor="cm-search" className="field-label">Search messages</label>
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input id="cm-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, phone, subject, message..." className="field-input !pl-10" />
          </div>
        </div>
        <div>
          <label htmlFor="cm-status" className="field-label">Status</label>
          <select id="cm-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="field-input field-select">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full min-w-[860px] text-left">
          <thead>
            <tr className="border-b border-line bg-surface/70 text-[0.66rem] font-semibold tracking-[0.14em] uppercase text-muted">
              <th className="px-5 py-4">Sender</th>
              <th className="px-4 py-4">Subject / Message</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Received</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-14 text-center text-[0.92rem] text-muted">
                  {rows.length === 0 ? "No contact messages yet." : "No messages match your filters."}
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const waLink = r.phone ? buildCustomerWhatsAppLink(r.phone, `Hi ${r.name}, this is ISHA REALESTATE replying to your website message.`) : null;
                return (
                  <tr key={r.id} className="hover:bg-surface/40 align-top">
                    <td className="px-5 py-4">
                      <p className="text-[0.92rem] font-medium text-charcoal">{r.name}</p>
                      <p className="text-[0.78rem] text-muted mt-1">{r.phone || "No phone"}</p>
                      {r.email && <p className="text-[0.75rem] text-muted mt-0.5 break-all">{r.email}</p>}
                    </td>
                    <td className="px-4 py-4 max-w-md">
                      {r.subject && <p className="text-[0.86rem] font-medium text-charcoal mb-1">{r.subject}</p>}
                      <p className="text-[0.84rem] text-muted line-clamp-2">{r.message}</p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        aria-label={`Status for message from ${r.name}`}
                        value={STATUS_OPTIONS.includes((r.status || "new").toLowerCase() as (typeof STATUS_OPTIONS)[number]) ? (r.status || "new").toLowerCase() : "new"}
                        onChange={(e) => saveRecord(r, e.target.value)}
                        disabled={saving}
                        className="field-input field-select !py-2 !px-3 !text-[0.75rem] !w-32"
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
                            <MessageCircle className="w-3.5 h-3.5" /> Reply
                          </a>
                        )}
                        <button type="button" onClick={() => setDeleting(r)} className="p-2 border border-error/20 text-error hover:bg-error/5" aria-label={`Delete message from ${r.name}`}>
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
        <DetailModal title={`Message from ${selected.name}`} onClose={() => setSelected(null)}>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={editStatus} />
              <span className="text-[0.8rem] text-muted">{formatDateTime(selected.created_at)}</span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[0.88rem] bg-surface border border-line p-5">
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Email</dt>
                <dd className="text-charcoal mt-1 break-all">{selected.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Phone</dt>
                <dd className="text-charcoal mt-1">{selected.phone || "—"}</dd>
              </div>
              {selected.subject && (
                <div className="sm:col-span-2">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Subject</dt>
                  <dd className="text-charcoal mt-1">{selected.subject}</dd>
                </div>
              )}
            </dl>

            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted mb-2">Message</p>
              <div className="p-4 bg-surface border border-line text-[0.92rem] leading-[1.85] text-charcoal whitespace-pre-wrap">{selected.message}</div>
            </div>

            <div>
              <label htmlFor="cm-detail-status" className="field-label">Status</label>
              <select id="cm-detail-status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="field-input field-select">
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="cm-detail-notes" className="field-label">Internal Notes (admin-only)</label>
              <textarea id="cm-detail-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="field-input min-h-[110px] resize-y" placeholder="Internal follow-up notes..." />
            </div>

            {feedback && !feedback.ok && (
              <p className="flex items-center gap-2 text-[0.84rem] text-error">
                <AlertCircle className="w-4 h-4 shrink-0" /> {feedback.text}
              </p>
            )}
            {feedback?.ok && (
              <p className="flex items-center gap-2 text-[0.84rem] text-navy">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-gold-text" /> {feedback.text}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={saving} onClick={() => saveRecord()} className="btn-primary">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
              {selected.phone && (
                <a href={buildCustomerWhatsAppLink(selected.phone, `Hi ${selected.name}, this is ISHA REALESTATE replying to your message.`) || "#"} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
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
          title="Delete this message?"
          description={`Permanently delete the contact message from ${deleting.name}?`}
          busy={busy}
          onConfirm={removeRow}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
