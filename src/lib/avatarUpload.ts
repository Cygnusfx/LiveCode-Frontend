import { supabase } from "./supabaseClient";

const MAX_DIMENSION = 512; // avatars never need to be bigger than this
const JPEG_QUALITY = 0.85;
const MAX_RAW_FILE_SIZE = 10 * 1024 * 1024; // 10MB — reject absurd uploads outright

async function resizeImage(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const targetWidth = Math.round(img.width * scale);
  const targetHeight = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Failed to compress image")),
      "image/jpeg",
      JPEG_QUALITY,
    );
  });
}

export async function uploadAvatar(
  userId: string,
  file: File,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file");
  }
  if (file.size > MAX_RAW_FILE_SIZE) {
    throw new Error("Image is too large (max 10MB)");
  }

  const resized = await resizeImage(file);
  const filePath = `${userId}/avatar.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, resized, {
      upsert: true,
      contentType: "image/jpeg",
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return `${data.publicUrl}?t=${Date.now()}`;
}
