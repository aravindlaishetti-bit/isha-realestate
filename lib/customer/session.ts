import { createHmac, timingSafeEqual } from "node:crypto";

export const CUSTOMER_COOKIE_NAME = "isha_customer_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export interface CustomerSession {
  id: string;
  fullName: string;
  phone: string;
  expiresAt: number;
}

function getSecret(): string {
  const secret = process.env.CUSTOMER_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Customer session secret is missing or too short.");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

export function createCustomerSessionToken(customer: {
  id: string;
  full_name: string;
  phone: string;
}): string {
  const session: CustomerSession = {
    id: customer.id,
    fullName: customer.full_name,
    phone: customer.phone,
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
  };

  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyCustomerSessionToken(
  token: string | undefined
): CustomerSession | null {
  if (!token || token.length > 4096) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [payload, suppliedSignature] = parts;
    const expectedSignature = sign(payload);

    const supplied = Buffer.from(suppliedSignature, "base64url");
    const expected = Buffer.from(expectedSignature, "base64url");

    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      return null;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as CustomerSession;

    if (
      typeof session.id !== "string" ||
      typeof session.fullName !== "string" ||
      typeof session.phone !== "string" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export const CUSTOMER_SESSION_MAX_AGE = SESSION_DURATION_SECONDS;
