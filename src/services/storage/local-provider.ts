import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StorageProvider } from "./types";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

/**
 * Dev-only fallback: writes to the local filesystem under public/uploads.
 * Works for local development but not for most production hosts (ephemeral
 * or read-only filesystems). Swap in an S3-compatible StorageProvider once
 * STORAGE_URL / STORAGE_BUCKET credentials (see .env.example) are available —
 * same interface, no call-site changes required.
 */
export class LocalStorageProvider implements StorageProvider {
  async upload({
    buffer,
    filename,
    contentType,
    folder = "recordings",
  }: {
    buffer: Buffer;
    filename: string;
    contentType: string;
    folder?: string;
  }): Promise<string> {
    void contentType;
    const uploadDir = path.join(UPLOAD_ROOT, folder);
    await mkdir(uploadDir, { recursive: true });
    const ext = path.extname(filename) || ".webm";
    const uniqueName = `${randomUUID()}${ext}`;
    await writeFile(path.join(uploadDir, uniqueName), buffer);
    return `/uploads/${folder}/${uniqueName}`;
  }
}
