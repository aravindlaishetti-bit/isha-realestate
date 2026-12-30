"use client";

import { Loader2, Trash2, X } from "lucide-react";

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const s = (status ?? "new").toLowerCase();
  const styles: Record<string, string> = {
    new: "bg-gold-soft text-navy border-gold/40",
    contacted: "bg-blue-50 text-blue-800 border-blue-200",
    read: "bg-blue-50 text-blue-800 border-blue-200",
    confirmed: "bg-blue-50 text-blue-800 border-blue-200",
    qualified: "bg-indigo-50 text-indigo-800 border-indigo-200",
    replied: "bg-indigo-50 text-indigo-800 border-indigo-200",
    closed: "bg-surface text-muted border-line",
    completed: "bg-green-50 text-green-800 border-green-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
    available: "bg-green-50 text-green-800 border-green-200",
    published: "bg-green-50 text-green-800 border-green-200",
    draft: "bg-surface text-muted border-line",
    sold: "bg-charcoal/10 text-charcoal border-charcoal/20",
  };
  const cls = styles[s] ?? "bg-surface text-navy border-line";
  const label = s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <span className={`inline-flex px-2.5 py-1 border text-[0.64rem] font-semibold tracking-[0.08em] uppercase ${cls}`}>
      {label}
    </span>
  );
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-charcoal/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white border border-line max-w-md w-full p-6 sm:p-8 shadow-xl">
        <h2 className="font-serif-display text-3xl text-charcoal">{title}</h2>
        <p className="mt-4 text-[0.92rem] leading-[1.8] text-muted">{description}</p>
        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-error text-white text-[0.76rem] font-semibold tracking-[0.1em] uppercase hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            {confirmLabel}
          </button>
          <button type="button" onClick={onCancel} disabled={busy} className="btn-outline">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export function DetailModal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] bg-charcoal/50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="bg-white border border-line w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-line px-6 py-4 flex items-center justify-between gap-4 z-10">
          <h2 className="font-serif-display text-2xl text-charcoal">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center border border-line text-muted hover:text-navy hover:border-navy"
            aria-label="Close details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function AdminSetupNotice() {
  return (
    <div className="border border-gold/40 bg-gold-soft/50 p-5 text-[0.9rem] leading-[1.8] text-navy">
      <p className="font-semibold mb-1">Database table not found</p>
      <p className="text-muted">
        Run the SQL migration in{" "}
        <code className="text-charcoal bg-white px-1.5 py-0.5 border border-line">
          supabase/migrations/20261229000000_isha_platform_setup.sql
        </code>{" "}
        in the Supabase Dashboard SQL Editor, then refresh this page.
      </p>
    </div>
  );
}
