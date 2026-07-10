import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { Image } from "react-native";
import { shareFile } from "./fileSharing";

export type StoredImage = {
  id: string;
  name: string;
  mimeType: string;
  base64: string;
  createdAt: number;
};

export function isImageField(fieldName: string): boolean {
  const lower = fieldName.toLowerCase();
  return lower === "image" || lower === "images" || lower.includes("photo") || lower.includes("image");
}

export function normalizeImageArray(value: unknown): StoredImage[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter((item) => item && typeof item === "object") as StoredImage[];
  return [];
}

export async function pickStoredImage(options?: { squareOnly?: boolean }): Promise<StoredImage | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: "image/*",
    multiple: false,
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];

  if (options?.squareOnly) {
    await ensureSquareImage(asset.uri);
  }

  const base64 = await FileSystem.readAsStringAsync(asset.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return {
    id: `img_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    name: asset.name || `image_${Date.now()}`,
    mimeType: asset.mimeType || "image/jpeg",
    base64,
    createdAt: Date.now(),
  };
}

export async function ensureSquareImage(uri: string): Promise<void> {
  const size = await new Promise<{ width: number; height: number }>((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      (error) => reject(error)
    );
  });

  if (size.width !== size.height) {
    throw new Error("Please choose a square 1:1 image.");
  }
}

export function getImageDataUri(image: StoredImage): string {
  return `data:${image.mimeType || "image/jpeg"};base64,${image.base64}`;
}

export async function writeStoredImageToCache(image: StoredImage): Promise<string> {
  const extension = image.mimeType?.includes("png") ? "png" : image.mimeType?.includes("webp") ? "webp" : "jpg";
  const safeName = (image.name || `passify_image.${extension}`)
    .replace(/[^\w.\-]+/g, "_")
    .replace(/\.(jpeg|jpg|png|webp)$/i, "");
  const uri = `${FileSystem.cacheDirectory}${safeName}_${Date.now()}.${extension}`;
  await FileSystem.writeAsStringAsync(uri, image.base64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return uri;
}

export async function exportStoredImage(
  image: StoredImage,
  onMessage?: (message: string, type: "success" | "error" | "info" | "warning") => void
): Promise<boolean> {
  const uri = await writeStoredImageToCache(image);
  return shareFile(uri, image.mimeType || "image/jpeg", onMessage);
}
