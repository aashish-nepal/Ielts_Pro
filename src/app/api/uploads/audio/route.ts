import { NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { storageProvider } from "@/services/storage";

const MAX_BYTES = 30 * 1024 * 1024; // ~30MB — enough for a full IELTS listening section as MP3

export async function POST(request: Request) {
  const session = await auth();
  if (
    !session?.user?.id ||
    (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (!file.type.startsWith("audio/")) {
    return NextResponse.json({ error: "File must be an audio file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 30MB)" }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const url = await storageProvider.upload({
    buffer,
    filename: file.name || "audio.mp3",
    contentType: file.type,
    folder: "audio",
  });

  return NextResponse.json({ url });
}
