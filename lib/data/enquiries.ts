import type { SupabaseClient } from "@supabase/supabase-js";

export interface PublicEnquiryInput {
  intent: "buy" | "sell";
  name: string;
  phone: string;
  location: string;
  landType: string;
  size: string;
  /** Buy budget or sell expected price. */
  budget: string;
  email: string;
  message: string;
  attachments: string[];
  customerId?: string | null;
}

interface DbErrorLike {
  code?: string;
  message?: string;
  details?: string;
}

export const SELLER_BUCKET = "seller-enquiry-images";

function extractPlainNumber(value: string): number | null {
  const t = value.trim().replace(/[,]/g, "");
  if (/^\d+(\.\d+)?$/.test(t)) {
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function buildComposedMessage(input: PublicEnquiryInput, includeNumericText = false): string {
  const lines: string[] = [];
  if (input.message.trim()) lines.push(input.message.trim());

  const extras: string[] = [];
  if (input.email.trim()) extras.push(`Email: ${input.email.trim()}`);
  if (includeNumericText) {
    if (input.size.trim()) extras.push(`Original Size: ${input.size.trim()}`);
    if (input.budget.trim()) {
      const label = input.intent === "sell" ? "Expected Price" : "Budget";
      extras.push(`Original ${label}: ${input.budget.trim()}`);
    }
  }
  if (input.attachments.length > 0) {
    extras.push(
      `Attached seller images (${input.attachments.length}):\n${input.attachments
        .map((p) => `- ${SELLER_BUCKET}:${p}`)
        .join("\n")}`
    );
  }

  if (extras.length > 0) {
    if (lines.length > 0) lines.push("");
    lines.push(...extras);
  }
  return lines.join("\n") || `${input.intent === "sell" ? "Land selling" : "Land buying"} enquiry from ${input.name}`;
}

export function extractEnquiryAttachments(row: {
  attachments?: string[] | null;
  message?: string | null;
}): string[] {
  const found = new Set<string>();
  if (Array.isArray(row.attachments)) {
    for (const p of row.attachments) {
      if (typeof p === "string" && p.trim()) found.add(p.trim());
    }
  }
  const msg = row.message ?? "";
  const regex = /seller-enquiry-images:([^\s)]+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(msg)) !== null) {
    if (match[1]) found.add(match[1]);
  }
  return Array.from(found);
}

export function normalizeStatusValue(status: string | null | undefined): string {
  return (status ?? "new").trim().toLowerCase();
}

/**
 * Inserts an enquiry into the pre-existing public.enquiries table without ever
 * dropping or altering its required structure. Adapts gracefully if optional
 * added columns (email, attachments) or specific status casing differ.
 */
export async function insertPublicEnquiry(
  supabase: SupabaseClient,
  input: PublicEnquiryInput
): Promise<{ ok: boolean; code?: string }> {
  const payload: Record<string, unknown> = {
    intent: input.intent,
    name: input.name,
    phone: input.phone,
    location: input.location,
    land_type: input.landType || null,
    size: input.size || null,
    budget: input.budget || null,
    message: buildComposedMessage(input),
    status: "new",
  };

  if (input.customerId) payload.customer_id = input.customerId;
  if (input.email) payload.email = input.email;
  if (input.attachments.length > 0) payload.attachments = input.attachments;

  let coercedNumeric = false;
  let triedCapitalStatus = false;
  let triedEmptyNumericFallback = false;
  const droppedOptional = new Set<string>();

  for (let attempt = 0; attempt < 12; attempt++) {
    const { error } = await supabase.from("enquiries").insert(payload);

    if (!error) {
      return { ok: true };
    }

    const code = (error as DbErrorLike).code ?? "";
    const msg =
      ((error as DbErrorLike).message ?? "") +
      " " +
      ((error as DbErrorLike).details ?? "");

    // 1. Missing optional column -> remove just that column and retry.
    if (code === "PGRST204" || code === "42703") {
      const missingColMatch = msg.match(/'([^']+)' column/i);
      const namedCol = missingColMatch?.[1];
      if (namedCol && namedCol in payload && !droppedOptional.has(namedCol)) {
        droppedOptional.add(namedCol);
        delete payload[namedCol];
        continue;
      }
      let dropped = false;
      for (const optionalKey of ["attachments", "email", "updated_at", "customer_id"]) {
        if (optionalKey in payload && !droppedOptional.has(optionalKey)) {
          droppedOptional.add(optionalKey);
          delete payload[optionalKey];
          dropped = true;
          break;
        }
      }
      if (dropped) continue;
    }

    // 2. Numeric type mismatch on size/budget -> coerce, keep original text in message.
    if (code === "22P02" && !coercedNumeric) {
      coercedNumeric = true;
      payload.size = extractPlainNumber(input.size) ?? 0;
      payload.budget = extractPlainNumber(input.budget) ?? 0;
      payload.message = buildComposedMessage(input, true);
      continue;
    }

    // 3. Not-null violation -> handle status or optional text columns precisely.
    if (code === "23502") {
      const nullCol = msg.match(/column "([^"]+)"/i)?.[1];
      if (nullCol === "status") {
        if (!triedCapitalStatus) {
          triedCapitalStatus = true;
          payload.status = "New";
          continue;
        }
      } else if (nullCol && nullCol in payload && !coercedNumeric) {
        coercedNumeric = true;
        if (nullCol === "size" || nullCol === "budget") {
          payload.size = extractPlainNumber(input.size) ?? 0;
          payload.budget = extractPlainNumber(input.budget) ?? 0;
          payload.message = buildComposedMessage(input, true);
        } else {
          payload[nullCol] = "";
        }
        continue;
      }
    }

    // 4. Check constraint on status -> try title case, then omit status to use DB default.
    if (code === "23514") {
      if (!triedCapitalStatus) {
        triedCapitalStatus = true;
        payload.status = "New";
        continue;
      }
      if ("status" in payload && !triedEmptyNumericFallback) {
        triedEmptyNumericFallback = true;
        delete payload.status;
        continue;
      }
    }

    console.error("Enquiry insert failed:", code, msg.slice(0, 240));
    return { ok: false, code };
  }

  return { ok: false, code: "MAX_ATTEMPTS" };
}
