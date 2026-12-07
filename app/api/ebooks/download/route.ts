import { NextResponse } from "next/server";
import { contentRequest } from "@/lib/content-store";

type Order = {
  status: string;
  payment_status: string;
  order_items: { book_id: string | null }[];
};
type Book = { digital_file_path: string | null; format: string };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderNumber = (url.searchParams.get("number") || "").trim();
  const email = (url.searchParams.get("email") || "").trim().toLowerCase();
  const bookId = (url.searchParams.get("book") || "").trim();

  if (!/^YS-[A-Z0-9]{10}$/.test(orderNumber) ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      !/^[0-9a-f-]{36}$/i.test(bookId)) {
    return NextResponse.json({ error: "A valid order reference, checkout email and book are required." }, { status: 400 });
  }

  try {
    const orders = await contentRequest<Order[]>(
      `orders?select=status,payment_status,order_items(book_id)&order_number=eq.${encodeURIComponent(orderNumber)}&email=eq.${encodeURIComponent(email)}&limit=1`,
    );
    const order = orders[0];
    if (!order || order.status === "cancelled" ||
        order.payment_status !== "verified" ||
        !order.order_items?.some(item => item.book_id === bookId)) {
      return NextResponse.json({ error: "This purchase is not verified for digital access." }, { status: 403 });
    }

    const books = await contentRequest<Book[]>(
      `books?select=digital_file_path,format&id=eq.${encodeURIComponent(bookId)}&published=eq.true&limit=1`,
    );
    const book = books[0];
    if (!book?.digital_file_path || !["digital", "both"].includes(book.format)) {
      return NextResponse.json({ error: "The digital edition is not available yet. Please contact the author." }, { status: 404 });
    }

    const projectUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!projectUrl || !serviceKey) {
      return NextResponse.json({ error: "Private file delivery is not configured." }, { status: 503 });
    }

    const objectPath = book.digital_file_path;
    if (objectPath.includes("..") || objectPath.startsWith("/") || objectPath.includes("://")) {
      return NextResponse.json({ error: "The stored file reference is invalid." }, { status: 500 });
    }

    const signed = await fetch(
      `${projectUrl}/storage/v1/object/sign/paid-ebooks/${objectPath.split("/").map(encodeURIComponent).join("/")}`,
      {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ expiresIn: 60 }),
        cache: "no-store",
      },
    );
    if (!signed.ok) {
      const detail = await signed.text();
      return NextResponse.json({ error: `Secure download could not be prepared: ${detail.slice(0, 180)}` }, { status: 502 });
    }
    const result = await signed.json() as { signedURL?: string; signedUrl?: string };
    const signedPath = result.signedURL || result.signedUrl;
    if (!signedPath) return NextResponse.json({ error: "Storage did not return a secure download link." }, { status: 502 });
    const withDownload = `${signedPath}${signedPath.includes("?") ? "&" : "?"}download=true`;
    const downloadUrl = withDownload.startsWith("http")
      ? withDownload
      : `${projectUrl}/storage/v1${withDownload.startsWith("/") ? withDownload : `/${withDownload}`}`;
    return NextResponse.redirect(downloadUrl, { status: 302 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Secure download is temporarily unavailable." },
      { status: 503 },
    );
  }
}
