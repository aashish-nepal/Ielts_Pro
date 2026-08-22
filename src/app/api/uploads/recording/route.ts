import { NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { storageProvider } from "@/services/storage";

const MAX_BYTES = 15 * 1024 * 1024; // 15MB — generous for a few minutes of compressed audio

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Recording too large" }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const url = await storageProvider.upload({
    buffer,
    filename: file.name || "recording.webm",
    contentType: file.type || "audio/webm",
  });

  return NextResponse.json({ url });
}
