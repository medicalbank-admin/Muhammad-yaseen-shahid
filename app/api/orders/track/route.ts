import { NextResponse } from "next/server";
import { contentRequest } from "@/lib/content-store";

type TrackedOrder = {
  order_number: string;
  status: string;
  payment_status: string;
  total: number;
  created_at: string;
  customer_name: string;
  order_items: { book_id: string | null; book_title: string }[];
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const number = (url.searchParams.get("number") || "").trim().toUpperCase();
  const email = (url.searchParams.get("email") || "").trim().toLowerCase();
  if (!/^YS-[A-Z0-9]{10}$/.test(number) || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "A valid order reference and email are required." }, { status: 400 });
  }
  try {
    const matches = await contentRequest<{ id: string }[]>(
      `orders?select=id&order_number=eq.${encodeURIComponent(number)}&email=eq.${encodeURIComponent(email)}&limit=1`,
    );
    if (!matches.length) return NextResponse.json({ error: "No matching order was found." }, { status: 404 });

    const orders = await contentRequest<TrackedOrder[]>(
      `orders?select=order_number,status,payment_status,total,created_at,customer_name,order_items(book_id,book_title)&email=eq.${encodeURIComponent(email)}&order=created_at.desc`,
    );
    return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Purchase history is unavailable." },
      { status: 503 },
    );
  }
}
