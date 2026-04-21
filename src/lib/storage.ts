// ============================================================================
// Hybrid storage:
//  - Production (Vercel): uses Vercel Blob when BLOB_READ_WRITE_TOKEN is set.
//    Enable Blob in your Vercel project → Storage tab; the token is injected
//    automatically into deployments.
//  - Local dev: writes to ./uploads/<userId>/<fileId>.<ext>.
// ============================================================================

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { put, del } from "@vercel/blob";

const LOCAL_BASE = process.env.UPLOAD_DIR || "./uploads";

function useBlob(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

/** Returns an opaque `storagePath` string that `readUpload` understands. */
export async function writeUpload(
  userId: string,
  fileId: string,
  ext: string,
  data: Buffer,
): Promise<string> {
  if (useBlob()) {
    const key = `amex-analyzer/${userId}/${fileId}${ext}`;
    const result = await put(key, data, {
      access: "public", // Vercel Blob doesn't support private for individual blobs;
      // the URL is unguessable and not enumerated, but if you need stricter access
      // move to S3/R2 with signed URLs.
      addRandomSuffix: false,
      contentType:
        ext === ".csv"
          ? "text/csv"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return result.url;
  }
  const dir = path.join(LOCAL_BASE, userId);
  const full = path.join(dir, `${fileId}${ext}`);
  await mkdir(dir, { recursive: true });
  await writeFile(full, data);
  return full;
}

export async function readUpload(storagePath: string): Promise<Buffer> {
  if (storagePath.startsWith("https://") || storagePath.startsWith("http://")) {
    const res = await fetch(storagePath);
    if (!res.ok) throw new Error(`Blob fetch failed: ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }
  return readFile(storagePath);
}

export async function deleteUpload(storagePath: string): Promise<void> {
  if (storagePath.startsWith("http")) {
    try {
      await del(storagePath, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // swallow — best-effort cleanup
    }
    return;
  }
  try {
    await (await import("node:fs/promises")).unlink(storagePath);
  } catch {}
}
