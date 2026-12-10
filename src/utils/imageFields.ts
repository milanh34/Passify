// src/utils/imageFields.ts

import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { Image } from "react-native";
import { shareFile } from "./fileSharing";
import { withSystemUI } from "./inactivityTracker";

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

const getImageDimensions = (uri: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      (error) => reject(error)
    );
  });
};

const processImageWithPrompt = async (
  uri: string,
  name: string,
  mimeType: string,
  onPromptResize?: (fileName: string, width: number, height: number) => Promise<number | false>
): Promise<{ uri: string; mimeType: string }> => {
  try {
    const { width, height } = await getImageDimensions(uri);

    if (width <= 400 && height <= 400) {
      return { uri, mimeType };
    }

    let selectedDimension: number | false = false;

    if (onPromptResize) {
      selectedDimension = await onPromptResize(name, width, height);
    }

    if (selectedDimension !== false && (width > selectedDimension || height > selectedDimension)) {
      try {
        let newWidth = width;
        let newHeight = height;

        if (width > height) {
          newWidth = selectedDimension;
          newHeight = Math.round((height / width) * selectedDimension);
        } else {
          newHeight = selectedDimension;
          newWidth = Math.round((width / height) * selectedDimension);
        }

        const format = mimeType?.includes("png")
          ? ImageManipulator.SaveFormat.PNG
          : ImageManipulator.SaveFormat.JPEG;

        const manipResult = await ImageManipulator.manipulateAsync(
          uri,
          [{ resize: { width: newWidth, height: newHeight } }],
          { compress: 0.8, format }
        );

        return {
          uri: manipResult.uri,
          mimeType: format === ImageManipulator.SaveFormat.PNG ? "image/png" : "image/jpeg",
        };
      } catch (error) {
        console.warn("Compression failed, falling back to original:", error);
        return { uri, mimeType };
      }
    }

    return { uri, mimeType };
  } catch (err) {
    console.warn("Failed to get image dimensions, skipping compression:", err);
    return { uri, mimeType };
  }
};

export async function pickStoredImages(
  onPromptResize?: (fileName: string, width: number, height: number) => Promise<number | false>
): Promise<StoredImage[]> {
  const result = await withSystemUI(() =>
    DocumentPicker.getDocumentAsync({
      type: "image/*",
      multiple: true,
      copyToCacheDirectory: false,
    })
  );

  if (result.canceled || !result.assets?.length) return [];

  const images: StoredImage[] = [];

  for (const asset of result.assets) {
    const processed = await processImageWithPrompt(
      asset.uri,
      asset.name || "Image",
      asset.mimeType || "image/jpeg",
      onPromptResize
    );

    const id = `img_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
    const ext = processed.mimeType?.includes("png")
      ? "png"
      : processed.mimeType?.includes("webp")
        ? "webp"
        : "jpg";
    const localUri = `${FileSystem.documentDirectory}${id}.${ext}`;

    await FileSystem.copyAsync({ from: processed.uri, to: localUri });

    images.push({
      id,
      name: asset.name || `image_${Date.now()}`,
      mimeType: processed.mimeType,
      uri: localUri,
      createdAt: Date.now(),
    });
  }
  return images;
}

const ATTACHMENT_FILE_PREFIX = "img_";

function fileNameOf(uri: string): string {
  return uri.split("/").pop() ?? "";
}

/** File names of every attachment referenced by the vault. */
export function collectReferencedAttachmentFiles(database: Record<string, any[]>): Set<string> {
  const names = new Set<string>();
  for (const accounts of Object.values(database)) {
    for (const account of accounts || []) {
      for (const key of Object.keys(account)) {
        if (!isImageField(key) || !Array.isArray(account[key])) continue;
        for (const img of account[key]) {
          if (img && typeof img.uri === "string") names.add(fileNameOf(img.uri));
        }
      }
    }
  }
  return names;
}

/**
 * Deletes attachment files that no account refers to any more (left behind by
 * deleted accounts, platforms or fields, replaced images, or a cancelled form).
 * Call only with the real vault right after it loaded, before any editing starts,
 * so images picked for an unsaved form are never touched.
 */
export async function cleanupOrphanedAttachments(database: Record<string, any[]>): Promise<number> {
  const dir = FileSystem.documentDirectory;
  if (!dir) return 0;

  const referenced = collectReferencedAttachmentFiles(database);
  const files = await FileSystem.readDirectoryAsync(dir);
  const orphans = files.filter(
    (name) => name.startsWith(ATTACHMENT_FILE_PREFIX) && !referenced.has(name)
  );

  await Promise.all(
    orphans.map((name) => FileSystem.deleteAsync(dir + name, { idempotent: true }))
  );
  return orphans.length;
}

/**
 * The current location of a stored attachment. Attachments are saved with a full
 * path, but on iOS the app folder's path can change when the app is updated, which
 * would leave old paths pointing nowhere. Attachment files always live directly in
 * the app's document folder, so rebuild the path from the current folder.
 */
export function resolveImageUri(image: StoredImage): string {
  const uri = image.uri;
  const dir = FileSystem.documentDirectory;
  if (!uri || !dir || !uri.startsWith("file:")) return uri;

  const name = fileNameOf(uri);
  return name.startsWith(ATTACHMENT_FILE_PREFIX) ? dir + name : uri;
}

export function getImageDataUri(image: StoredImage): string {
  return resolveImageUri(image);
}

export async function exportStoredImage(
  image: StoredImage,
  onMessage?: (message: string, type: "success" | "error" | "info" | "warning") => void
): Promise<boolean> {
  return shareFile(resolveImageUri(image), image.mimeType || "image/jpeg", onMessage);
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
              bundled[img.id] = await FileSystem.readAsStringAsync(resolveImageUri(img), {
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

/**
 * Points the images of decoded (not yet imported) accounts at in-memory data URIs,
 * so they can be previewed without writing anything to disk.
 */
export function attachPreviewImageUris(
  bundledImages: Record<string, string>,
  database: Record<string, any[]>
): void {
  for (const accounts of Object.values(database)) {
    for (const account of accounts) {
      for (const key of Object.keys(account)) {
        if (!isImageField(key) || !Array.isArray(account[key])) continue;
        for (const img of account[key] as StoredImage[]) {
          const data = bundledImages[img.id];
          if (data) img.uri = `data:${img.mimeType || "image/jpeg"};base64,${data}`;
        }
      }
    }
  }
}

/**
 * Writes the bundled images of one account that is being imported to app storage and
 * returns a copy of the account whose images point at the saved files.
 */
export async function persistImportedImages(
  account: Record<string, any>,
  bundledImages: Record<string, string> | undefined
): Promise<Record<string, any>> {
  if (!bundledImages) return account;

  const result: Record<string, any> = { ...account };
  for (const key of Object.keys(result)) {
    if (!isImageField(key) || !Array.isArray(result[key])) continue;

    const saved: StoredImage[] = [];
    for (const img of result[key] as StoredImage[]) {
      const data = bundledImages[img.id];
      if (!data) {
        saved.push(img);
        continue;
      }
      const ext = img.mimeType?.includes("png")
        ? "png"
        : img.mimeType?.includes("webp")
          ? "webp"
          : "jpg";
      const uri = `${FileSystem.documentDirectory}${img.id}.${ext}`;
      await FileSystem.writeAsStringAsync(uri, data, {
        encoding: FileSystem.EncodingType.Base64,
      });
      saved.push({ ...img, uri });
    }
    result[key] = saved;
  }
  return result;
}
