import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { contentRequest } from "@/lib/content-store";

export const runtime = "nodejs";

const allowed: Record<string, { extension: string; mime: string[] }> = {
  pdf: { extension: "pdf", mime: ["application/pdf", "application/octet-stream"] },
  epub: { extension: "epub", mime: ["application/epub+zip", "application/octet-stream"] },
  doc: { extension: "doc", mime: ["application/msword", "application/octet-stream"] },
  docx: { extension: "docx", mime: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"] },
  odt: { extension: "odt", mime: ["application/vnd.oasis.opendocument.text", "application/octet-stream"] },
};

function storageConfig() {
  const projectUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return projectUrl && serviceKey ? { projectUrl, serviceKey } : null;
}

function target(kind: string) {
  return kind === "manuscript"
    ? { bucket: "private-manuscripts", table: "literary_works", column: "manuscript_path", prefix: "manuscripts" }
    : { bucket: "paid-ebooks", table: "books", column: "digital_file_path", prefix: "editions" };
}

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      action?: string; kind?: string; record_id?: string; file_name?: string;
      content_type?: string; file_size?: number; path?: string;
    };
    if ((body.kind !== "manuscript" && body.kind !== "ebook") ||
        typeof body.record_id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.record_id)) {
      return NextResponse.json({ error: "Choose a valid content record." }, { status: 400 });
    }

    const config = storageConfig();
    if (!config) return NextResponse.json({ error: "Private storage is not configured. Check Supabase environment variables." }, { status: 503 });
    const { projectUrl, serviceKey } = config;
    const destination = target(body.kind);
    const records = await contentRequest<{ id: string }[]>(
      `${destination.table}?select=id&id=eq.${encodeURIComponent(body.record_id)}&limit=1`,
    );
    if (!records.length) return NextResponse.json({ error: "The selected content record was not found." }, { status: 404 });

    const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };

    if (body.action === "prepare") {
      if (typeof body.file_name !== "string" || body.file_name.length > 180 ||
          typeof body.content_type !== "string" || typeof body.file_size !== "number" ||
          body.file_size < 1 || body.file_size > 50 * 1024 * 1024) {
        return NextResponse.json({ error: "Choose a document smaller than 50 MB." }, { status: 413 });
      }
      const extension = body.file_name.split(".").pop()?.toLowerCase() || "";
      const spec = allowed[extension];
      if (!spec || !spec.mime.includes(body.content_type || "application/octet-stream")) {
        return NextResponse.json({ error: "Use PDF, EPUB, DOC, DOCX or ODT. Paid eBooks accept PDF or EPUB." }, { status: 415 });
      }
      if (body.kind === "ebook" && !["pdf", "epub"].includes(extension)) {
        return NextResponse.json({ error: "Paid eBooks must be PDF or EPUB files." }, { status: 415 });
      }

      const objectPath = `${destination.prefix}/${body.record_id}/${crypto.randomUUID()}.${spec.extension}`;
      const response = await fetch(
        `${projectUrl}/storage/v1/object/upload/sign/${destination.bucket}/${objectPath}`,
        { method: "POST", headers, body: JSON.stringify({}), cache: "no-store" },
      );
      if (!response.ok) {
        const detail = await response.text();
        return NextResponse.json({ error: `Could not prepare secure upload: ${detail.slice(0, 180)}` }, { status: 502 });
      }
      const result = await response.json() as { url?: string };
      if (!result.url) return NextResponse.json({ error: "Storage did not return a signed upload URL." }, { status: 502 });
      const uploadUrl = result.url.startsWith("http")
        ? result.url
        : `${projectUrl}/storage/v1${result.url.startsWith("/") ? result.url : `/${result.url}`}`;
      return NextResponse.json({ uploadUrl, path: objectPath, kind: body.kind, contentType: spec.mime[0] }, { status: 200 });
    }

    if (body.action === "complete") {
      if (typeof body.path !== "string" ||
          !body.path.startsWith(`${destination.prefix}/${body.record_id}/`) ||
          body.path.includes("..") || body.path.includes("://")) {
        return NextResponse.json({ error: "Invalid private file reference." }, { status: 400 });
      }
      const objectPath = body.path.split("/").map(encodeURIComponent).join("/");
      const head = await fetch(
        `${projectUrl}/storage/v1/object/${destination.bucket}/${objectPath}`,
        { method: "HEAD", headers, cache: "no-store" },
      );
      if (!head.ok) return NextResponse.json({ error: "The file has not finished uploading. Please try again." }, { status: 409 });

      await contentRequest(`${destination.table}?id=eq.${encodeURIComponent(body.record_id)}`, {
        method: "PATCH",
        body: JSON.stringify({ [destination.column]: body.path, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ ok: true, path: body.path, kind: body.kind }, { status: 200 });
    }

    return NextResponse.json({ error: "Unknown upload action." }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to process private upload." },
      { status: 400 },
    );
  }
}
