import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth/admin";
import { SELLER_BUCKET } from "@/lib/data/enquiries";

export async function POST(request: Request) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;

  let body: { paths?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const rawPaths = Array.isArray(body.paths) ? body.paths.slice(0, 20) : [];
  const paths = rawPaths.filter(
    (p): p is string =>
      typeof p === "string" &&
      p.startsWith("sellers/") &&
      !p.includes("..") &&
      /^[a-zA-Z0-9/_\-.]+$/.test(p)
  );

  if (paths.length === 0) {
    return NextResponse.json({ ok: true, urls: {} });
  }

  const { data, error } = await auth.supabase.storage
    .from(SELLER_BUCKET)
    .createSignedUrls(paths, 60 * 60);

  if (error) {
    return NextResponse.json(
      { ok: false, error: "Could not generate image preview links." },
      { status: 500 }
    );
  }

  const urls: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) {
      urls[item.path] = item.signedUrl;
    }
  }

  return NextResponse.json({ ok: true, urls });
}
