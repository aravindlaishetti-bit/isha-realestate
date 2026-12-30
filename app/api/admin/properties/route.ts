import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminApiGuard } from "@/lib/auth/admin";
import { validatePropertyInput } from "@/lib/validation/property";

function revalidatePublicPropertyPaths(slug?: string) {
  for (const p of ["/", "/lands", "/properties", "/buy-land", "/sell-land", "/sitemap.xml"]) {
    revalidatePath(p);
  }
  if (slug) revalidatePath(`/properties/${slug}`);
}

export async function POST(request: Request) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const parsed = validatePropertyInput(body, false);
  if (!parsed.valid) {
    return NextResponse.json(
      { ok: false, error: "Please fix the highlighted fields.", errors: parsed.errors },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const { error } = await auth.supabase.from("properties").insert({
    id,
    ...parsed.data,
    created_at: now,
    updated_at: now,
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: "A property with this slug already exists. Please choose a unique slug.", errors: { slug: "Slug must be unique." } },
        { status: 409 }
      );
    }
    if (error.code === "PGRST205" || error.code === "42P01") {
      return NextResponse.json(
        { ok: false, error: "Properties table does not exist yet. Please run the Supabase SQL migration first." },
        { status: 503 }
      );
    }
    console.error("Property create failed:", error.code, error.message);
    return NextResponse.json(
      { ok: false, error: `Could not create property (${error.message}).` },
      { status: 500 }
    );
  }

  revalidatePublicPropertyPaths(typeof parsed.data.slug === "string" ? parsed.data.slug : undefined);
  return NextResponse.json({ ok: true, id });
}
