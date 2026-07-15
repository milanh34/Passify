// src/utils/imageFields.ts

import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { shareFile } from "./fileSharing";

export type StoredImage = {
  id: string;
  name: string;
  mimeType: string;
  uri: string;
  createdAt: number;
};

export function isImageField(fieldName: string): boolean {
  const lower = fieldName.toLowerCase();
  return (
    lower === "image" || lower === "images" || lower.includes("photo") || lower.includes("image")
  );
}

export function normalizeImageArray(value: unknown): StoredImage[] {
  if (!value) return [];
  if (Array.isArray(value))
    return value.filter((item) => item && typeof item === "object") as StoredImage[];
  return [];
}

export async function pickStoredImages(): Promise<StoredImage[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: "image/*",
    multiple: true,
    copyToCacheDirectory: false,
  });

  if (result.canceled || !result.assets?.length) return [];

  const images: StoredImage[] = [];
  for (const asset of result.assets) {
    const id = `img_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
    const ext = asset.mimeType?.includes("png")
      ? "png"
      : asset.mimeType?.includes("webp")
        ? "webp"
        : "jpg";
    const localUri = `${FileSystem.documentDirectory}${id}.${ext}`;

    await FileSystem.copyAsync({ from: asset.uri, to: localUri });

    images.push({
      id,
      name: asset.name || `image_${Date.now()}`,
      mimeType: asset.mimeType || "image/jpeg",
      uri: localUri,
      createdAt: Date.now(),
    });
  }
  return images;
}

export function getImageDataUri(image: StoredImage): string {
  return image.uri;
}

export async function exportStoredImage(
  image: StoredImage,
  onMessage?: (message: string, type: "success" | "error" | "info" | "warning") => void
): Promise<boolean> {
  return shareFile(image.uri, image.mimeType || "image/jpeg", onMessage);
}

export async function bundleImagesForExport(
  database: Record<string, any[]>,
  onProgress?: (phase: string, processed: number, total: number) => void
): Promise<Record<string, string>> {
  const bundled: Record<string, string> = {};
  let totalImages = 0;

  for (const platformId of Object.keys(database)) {
    for (const account of database[platformId]) {
      for (const key of Object.keys(account)) {
        if (isImageField(key) && Array.isArray(account[key])) {
          totalImages += account[key].length;
        }
      }
    }
  }

  let processed = 0;
  for (const platformId of Object.keys(database)) {
    for (const account of database[platformId]) {
      for (const key of Object.keys(account)) {
        if (isImageField(key) && Array.isArray(account[key])) {
          for (const img of account[key] as StoredImage[]) {
            try {
              bundled[img.id] = await FileSystem.readAsStringAsync(img.uri, {
                encoding: FileSystem.EncodingType.Base64,
              });
            } catch (e) {
              console.warn(`Could not bundle image ${img.id}`);
            }
            processed++;
            if (onProgress) onProgress("bundleImages", processed, totalImages);
          }
        }
      }
    }
  }
  return bundled;
}

export async function restoreImagesFromImport(
  bundledImages: Record<string, string>,
  database: Record<string, any[]>,
  onProgress?: (phase: string, processed: number, total: number) => void
): Promise<void> {
  const imageIds = Object.keys(bundledImages);
  const totalImages = imageIds.length;
  let processed = 0;

  for (const platformId of Object.keys(database)) {
    for (const account of database[platformId]) {
      for (const key of Object.keys(account)) {
        if (isImageField(key) && Array.isArray(account[key])) {
          const images = account[key] as StoredImage[];
          for (const img of images) {
            if (bundledImages[img.id]) {
              const ext = img.mimeType?.includes("png") ? "png" : "jpg";
              const newUri = `${FileSystem.documentDirectory}${img.id}.${ext}`;
              await FileSystem.writeAsStringAsync(newUri, bundledImages[img.id], {
                encoding: FileSystem.EncodingType.Base64,
              });
              img.uri = newUri;
              processed++;
              if (onProgress) onProgress("restoreImages", processed, totalImages);
            }
          }
        }
      }
    }
  }
}
