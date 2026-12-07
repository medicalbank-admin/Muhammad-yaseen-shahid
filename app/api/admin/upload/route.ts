import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";

export const runtime = "nodejs";

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    }
    const extension = allowedTypes[file.type];
    if (!extension) {
      return NextResponse.json({ error: "Use a JPG, PNG, WebP or AVIF image." }, { status: 415 });
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be 8 MB or smaller." }, { status: 413 });
    }

    const projectUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!projectUrl || !serviceKey) {
      return NextResponse.json({ error: "Image storage is not configured. Check the Supabase environment variables." }, { status: 503 });
    }

    const fileName = `${crypto.randomUUID()}.${extension}`;
    const objectPath = `uploads/${fileName}`;
    const uploadResponse = await fetch(`${projectUrl}/storage/v1/object/author-media/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": file.type,
        "x-upsert": "false",
      },
      body: await file.arrayBuffer(),
      cache: "no-store",
    });

    if (!uploadResponse.ok) {
      const details = await uploadResponse.text();
      return NextResponse.json({ error: `Storage upload failed: ${details.slice(0, 220)}` }, { status: 502 });
    }

    const url = `${projectUrl}/storage/v1/object/public/author-media/${objectPath}`;
    return NextResponse.json({ url, path: objectPath }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to upload image." },
      { status: 500 },
    );
  }
}
