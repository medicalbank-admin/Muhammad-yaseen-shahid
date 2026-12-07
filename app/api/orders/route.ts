import { NextResponse } from "next/server";
import { contentRequest } from "@/lib/content-store";

type CartItem = { book_id: string; quantity: number };
type BookRow = { id: string; format: string };

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) : "";
    const paymentMethod = body.payment_method === "bank_transfer" ? "bank_transfer" : body.payment_method === "cash_on_delivery" ? "cash_on_delivery" : "";
    const items = body.items;

    if (name.length < 2 || name.length > 100 ||
        !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 ||
        phone.length < 7 || phone.length > 30 ||
        !paymentMethod || !Array.isArray(items) || items.length < 1 || items.length > 20) {
      return NextResponse.json({ error: "Please complete the required checkout details." }, { status: 400 });
    }

    const cart = items as CartItem[];
    for (const item of cart) {
      if (!item || typeof item.book_id !== "string" || !/^[0-9a-f-]{36}$/i.test(item.book_id) ||
          !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
      }
    }

    const ids = [...new Set(cart.map(item => item.book_id))];
    const books = await contentRequest<BookRow[]>(
      `books?select=id,format&published=eq.true&id=in.(${ids.map(encodeURIComponent).join(",")})`,
    );
    if (books.length !== ids.length) {
      return NextResponse.json({ error: "A selected book is no longer available." }, { status: 400 });
    }

    const hasDigital = books.some(book => book.format === "digital");
    const needsShipping = books.some(book => book.format !== "digital");
    if (needsShipping && (address.length < 8 || address.length > 500 || city.length < 2 || city.length > 100)) {
      return NextResponse.json({ error: "Please provide a complete delivery address and city for print editions." }, { status: 400 });
    }
    if (hasDigital && paymentMethod !== "bank_transfer") {
      return NextResponse.json({ error: "Digital editions require bank transfer and manual payment verification." }, { status: 400 });
    }

    const order = await contentRequest<{
      order_number: string; total: number; payment_method: string; payment_status: string;
    }>("rpc/create_book_order", {
      method: "POST",
      body: JSON.stringify({
        p_customer_name: name,
        p_email: email,
        p_phone: phone,
        p_shipping_address: address,
        p_city: city,
        p_customer_note: note,
        p_items: cart,
        p_payment_method: paymentMethod,
      }),
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to place your order." },
      { status: 400 },
    );
  }
}
