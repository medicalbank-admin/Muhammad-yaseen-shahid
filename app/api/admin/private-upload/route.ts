import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { contentRequest } from "@/lib/content-store";

export const runtime = "nodejs";

const allowed: Record<string, { extension: string; mime: string[] }> = {
  pdf: { extension: "pdf", mime: ["application/pdf"] },
  epub: { extension: "epub", mime: ["application/epub+zip", "application/octet-stream"] },
  doc: { extension: "doc", mime: ["application/msword", "application/octet-stream"] },
  docx: { extension: "docx", mime: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"] },
  odt: { extension: "odt", mime: ["application/vnd.oasis.opendocument.text", "application/octet-stream"] },
};

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  let uploaded: { bucket: string; path: string } | null = null;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind");
    const recordId = form.get("record_id");

    if (!(file instanceof File) || (kind !== "manuscript" && kind !== "ebook") ||
        typeof recordId !== "string" || !/^[0-9a-f-]{36}$/i.test(recordId)) {
      return NextResponse.json({ error: "Choose a valid file and save its content record first." }, { status: 400 });
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "";
    const spec = allowed[extension];
    if (!spec || !spec.mime.includes(file.type || "application/octet-stream")) {
      return NextResponse.json({ error: "Use a PDF, EPUB, DOC, DOCX or ODT document. eBooks accept PDF or EPUB." }, { status: 415 });
    }
    if (kind === "ebook" && !["pdf", "epub"].includes(extension)) {
      return NextResponse.json({ error: "Paid eBooks must be PDF or EPUB files." }, { status: 415 });
    }
    if (file.size < 1 || file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: "The file must be smaller than 50 MB." }, { status: 413 });
    }

    const bucket = kind === "manuscript" ? "private-manuscripts" : "paid-ebooks";
    const table = kind === "manuscript" ? "literary_works" : "books";
    const column = kind === "manuscript" ? "manuscript_path" : "digital_file_path";
    const records = await contentRequest<Record<string, string>[]>(`${table}?select=id&id=eq.${encodeURIComponent(recordId)}&limit=1`);
    if (!records.length) return NextResponse.json({ error: "The selected content record was not found." }, { status: 404 });

    const projectUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!projectUrl || !serviceKey) {
      return NextResponse.json({ error: "Private storage is not configured. Check the Supabase environment variables." }, { status: 503 });
    }

    const safeName = `${crypto.randomUUID()}.${spec.extension}`;
    const objectPath = `${kind === "manuscript" ? "manuscripts" : "editions"}/${recordId}/${safeName}`;
    const upload = await fetch(`${projectUrl}/storage/v1/object/${bucket}/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "false",
      },
      body: await file.arrayBuffer(),
      cache: "no-store",
    });
    if (!upload.ok) {
      const detail = await upload.text();
      return NextResponse.json({ error: `Private upload failed: ${detail.slice(0, 220)}` }, { status: 502 });
    }
    uploaded = { bucket, path: objectPath };

    await contentRequest(`${table}?id=eq.${encodeURIComponent(recordId)}`, {
      method: "PATCH",
      body: JSON.stringify({ [column]: objectPath, updated_at: new Date().toISOString() }),
    });

    return NextResponse.json({ ok: true, path: objectPath, kind }, { status: 201 });
  } catch (error) {
    if (uploaded) {
      const projectUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
      if (projectUrl && serviceKey) {
        await fetch(`${projectUrl}/storage/v1/object/${uploaded.bucket}/${uploaded.path}`, {
          method: "DELETE",
          headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
          cache: "no-store",
        }).catch(() => undefined);
      }
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to upload private file." },
      { status: 400 },
    );
  }
}
