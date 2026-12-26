import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import crypto from "crypto";

/**
 * On-demand revalidation webhook for Sanity CMS publish events.
 * Configure in Sanity Manage > API > Webhooks with header:
 *   Authorization: Bearer <SANITY_REVALIDATE_SECRET>
 * or query param `?secret=<SANITY_REVALIDATE_SECRET>` (header preferred).
 */
function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return false;

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : request.headers.get("x-sanity-secret")?.trim() || "";

  if (!token) return false;

  const expectedBuf = Buffer.from(secret, "utf8");
  const receivedBuf = Buffer.from(token, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export async function POST(request: NextRequest) {
  if (!process.env.SANITY_REVALIDATE_SECRET) {
    return NextResponse.json(
      {
        error:
          "Revalidation webhook not configured. Set SANITY_REVALIDATE_SECRET in environment variables.",
      },
      { status: 503 }
    );
  }

  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { _type?: string; slug?: { current?: string } | string } = {};
  try {
    body = await request.json();
  } catch {
    // Allow empty body to revalidate everything safely
  }

  const docType = body._type;
  const slug =
    typeof body.slug === "string" ? body.slug : body.slug?.current || undefined;

  const revalidated: string[] = [];

  if (!docType || docType === "homepage") {
    revalidateTag("sanity-homepage", "max");
    revalidatePath("/");
    revalidated.push("/");
  }

  if (!docType || docType === "product") {
    revalidateTag("sanity-products", "max");
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/sitemap.xml");
    revalidated.push("/", "/shop", "/sitemap.xml");
    if (slug) {
      revalidatePath(`/product/${slug}`);
      revalidated.push(`/product/${slug}`);
    }
  }

  if (!docType || docType === "category") {
    revalidateTag("sanity-categories", "max");
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/sitemap.xml");
    revalidated.push("/", "/shop", "/sitemap.xml");
    if (slug) {
      revalidatePath(`/collections/${slug}`);
      revalidated.push(`/collections/${slug}`);
    }
  }

  if (!docType || docType === "lookbook") {
    revalidateTag("sanity-lookbook", "max");
    revalidatePath("/");
    revalidatePath("/lookbook");
    revalidated.push("/", "/lookbook");
  }

  return NextResponse.json({
    revalidated: true,
    type: docType || "all",
    paths: [...new Set(revalidated)],
  });
}

