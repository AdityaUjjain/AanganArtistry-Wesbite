import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const allowed = new Map([["image/png", ".png"], ["image/jpeg", ".jpg"], ["image/webp", ".webp"]]);

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = await request.formData();
    const file = data.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image." }, { status: 400 });
    if (!allowed.has(file.type) || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Use a PNG, JPEG or WEBP image under 5 MB." }, { status: 400 });
    const extension = allowed.get(file.type) || extname(file.name);
    const filename = `${Date.now()}-${randomBytes(6).toString("hex")}${extension}`;
    const directory = join(process.cwd(), "public", "uploads");
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, filename), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ data: { url: `/uploads/${filename}` } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    logServerError("admin-upload", error);
    return serviceUnavailable("Upload failed.");
  }
}
