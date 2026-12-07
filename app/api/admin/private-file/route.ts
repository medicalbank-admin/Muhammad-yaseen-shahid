import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { contentRequest } from "@/lib/content-store";

type StoredFile = { manuscript_path?: string | null; digital_file_path?: string | null };

export async function GET(request: Request) {
  if (!(await isAdminSessionValid())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  const recordId = url.searchParams.get("record_id") || "";
  if ((kind !== "manuscript" && kind !== "ebook") || !/^[0-9a-f-]{36}$/i.test(recordId)) {
    return NextResponse.json({ error: "Invalid private file request." }, { status: 400 });
  }

  try {
    const manuscript = kind === "manuscript";
    const table = manuscript ? "literary_works" : "books";
    const column = manuscript ? "manuscript_path" : "digital_file_path";
    const bucket = manuscript ? "private-manuscripts" : "paid-ebooks";
    const prefix = manuscript ? "manuscripts" : "editions";
    const rows = await contentRequest<StoredFile[]>(
      `${table}?select=${column}&id=eq.${encodeURIComponent(recordId)}&limit=1`,
    );
    const objectPath = rows[0]?.[column as keyof StoredFile];
    if (typeof objectPath !== "string" || !objectPath.startsWith(`${prefix}/${recordId}/`) ||
        objectPath.includes("..") || objectPath.includes("://")) {
      return NextResponse.json({ error: "No private file is attached to this record." }, { status: 404 });
    }

    const projectUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!projectUrl || !serviceKey) return NextResponse.json({ error: "Private storage is not configured." }, { status: 503 });

    const encodedPath = objectPath.split("/").map(encodeURIComponent).join("/");
    const signed = await fetch(`${projectUrl}/storage/v1/object/sign/${bucket}/${encodedPath}`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 300 }),
      cache: "no-store",
    });
    if (!signed.ok) return NextResponse.json({ error: "Could not prepare the private file." }, { status: 502 });
    const result = await signed.json() as { signedURL?: string; signedUrl?: string };
    const signedPath = result.signedURL || result.signedUrl;
    if (!signedPath) return NextResponse.json({ error: "Storage did not return a secure link." }, { status: 502 });
    const destination = signedPath.startsWith("http") ? signedPath : `${projectUrl}/storage/v1${signedPath.startsWith("/") ? signedPath : `/${signedPath}`}`;
    return NextResponse.redirect(destination);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Private file is unavailable." }, { status: 503 });
  }
}
