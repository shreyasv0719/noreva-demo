import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Sanity webhook secret is not configured." },
      { status: 503 },
    );
  }

  const providedSecret =
    request.headers.get("x-noreva-sanity-secret") ||
    new URL(request.url).searchParams.get("secret");

  if (providedSecret !== secret) {
    return NextResponse.json({ error: "Invalid webhook secret." }, { status: 401 });
  }

  let payload: { _type?: string; slug?: { current?: string } } = {};
  try {
    payload = await request.json();
  } catch {
    payload = {};
  }

  revalidatePath("/", "layout");

  if (payload._type === "product") {
    revalidatePath("/shop");
    revalidatePath("/lookbook");
    const slug = payload.slug?.current;
    if (slug) revalidatePath(`/product/${slug}`);
  } else if (payload._type === "category") {
    revalidatePath("/shop");
    const slug = payload.slug?.current;
    if (slug) revalidatePath(`/collections/${slug}`);
  } else if (payload._type === "lookbook") {
    revalidatePath("/lookbook");
  }

  return NextResponse.json({ revalidated: true, type: payload._type || "unknown" });
}
