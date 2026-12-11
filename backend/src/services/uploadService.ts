import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import type { MultipartFile } from "@fastify/multipart";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

const MIME_A_EXTENSION: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function esImagenValida(mimetype: string) {
  return mimetype in MIME_A_EXTENSION;
}

export async function guardarImagen(archivo: MultipartFile) {
  await mkdir(UPLOADS_DIR, { recursive: true });
  const extension = MIME_A_EXTENSION[archivo.mimetype];
  const nombreArchivo = `${randomUUID()}${extension}`;
  const rutaDestino = path.join(UPLOADS_DIR, nombreArchivo);

  await pipeline(archivo.file, createWriteStream(rutaDestino));

  return `/uploads/${nombreArchivo}`;
}

export async function eliminarImagen(url: string | null) {
  if (!url) return;
  const nombreArchivo = path.basename(url);
  await unlink(path.join(UPLOADS_DIR, nombreArchivo)).catch(() => undefined);
}
