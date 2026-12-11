// src/utils/pngEncoder.ts

import { unzlibSync, zlibSync } from "fflate";

export type PNGProgressCallback = (phase: string, percent: number) => void;

export async function encodePNG(
  pixels: Uint8Array,
  width: number,
  height: number,
  onProgress?: PNGProgressCallback
): Promise<Uint8Array> {
  onProgress?.("Creating PNG structure", 0);

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

  onProgress?.("Creating PNG structure", 20);

  const ihdr = createChunk("IHDR", createIHDR(width, height));

  onProgress?.("Compressing image data", 0);

  const imageData = await createImageData(pixels, width, height, onProgress);
  const idat = createChunk("IDAT", imageData);

  onProgress?.("Finalizing PNG", 0);

  const iend = createChunk("IEND", new Uint8Array(0));

  const totalLength = signature.length + ihdr.length + idat.length + iend.length;
  const png = new Uint8Array(totalLength);
  let offset = 0;

  png.set(signature, offset);
  offset += signature.length;
  png.set(ihdr, offset);
  offset += ihdr.length;
  png.set(idat, offset);
  offset += idat.length;
  png.set(iend, offset);

  onProgress?.("Finalizing PNG", 100);

  return png;
}

function createIHDR(width: number, height: number): Uint8Array {
  const data = new Uint8Array(13);
  const view = new DataView(data.buffer);

  view.setUint32(0, width, false);
  view.setUint32(4, height, false);
  data[8] = 8;
  data[9] = 6;
  data[10] = 0;
  data[11] = 0;
  data[12] = 0;

  return data;
}

async function createImageData(
  pixels: Uint8Array,
  width: number,
  height: number,
  onProgress?: PNGProgressCallback
): Promise<Uint8Array> {
  const bytesPerRow = width * 4;
  const filteredData = new Uint8Array(height * (bytesPerRow + 1));

  const updateInterval = Math.max(1, Math.floor(height / 100));

  for (let y = 0; y < height; y++) {
    filteredData[y * (bytesPerRow + 1)] = 0;
    filteredData.set(
      pixels.slice(y * bytesPerRow, (y + 1) * bytesPerRow),
      y * (bytesPerRow + 1) + 1
    );

    if (onProgress && y % updateInterval === 0) {
      const percent = Math.min(100, Math.floor((y / height) * 100));
      onProgress("Compressing image data", percent);
    }
  }

  onProgress?.("Compressing image data", 100);

  return deflateStore(filteredData);
}

function deflateStore(data: Uint8Array): Uint8Array {
  const maxBlockSize = 65535;
  const numBlocks = Math.ceil(data.length / maxBlockSize);

  let totalSize = 0;
  for (let i = 0; i < numBlocks; i++) {
    totalSize += 5;
    const blockSize = Math.min(maxBlockSize, data.length - i * maxBlockSize);
    totalSize += blockSize;
  }

  const compressed = new Uint8Array(totalSize + 6);

  compressed[0] = 0x78;
  compressed[1] = 0x01;

  let offset = 2;
  for (let i = 0; i < numBlocks; i++) {
    const isLast = i === numBlocks - 1;
    const blockStart = i * maxBlockSize;
    const blockSize = Math.min(maxBlockSize, data.length - blockStart);

    compressed[offset++] = isLast ? 0x01 : 0x00;
    compressed[offset++] = blockSize & 0xff;
    compressed[offset++] = (blockSize >> 8) & 0xff;
    compressed[offset++] = ~blockSize & 0xff;
    compressed[offset++] = (~blockSize >> 8) & 0xff;

    compressed.set(data.slice(blockStart, blockStart + blockSize), offset);
    offset += blockSize;
  }

  const adler = adler32(data);
  compressed[offset++] = (adler >> 24) & 0xff;
  compressed[offset++] = (adler >> 16) & 0xff;
  compressed[offset++] = (adler >> 8) & 0xff;
  compressed[offset++] = adler & 0xff;

  return compressed;
}

function adler32(data: Uint8Array): number {
  let a = 1;
  let b = 0;
  const MOD_ADLER = 65521;

  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % MOD_ADLER;
    b = (b + a) % MOD_ADLER;
  }

  return (b << 16) | a;
}

function createChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new Uint8Array([
    type.charCodeAt(0),
    type.charCodeAt(1),
    type.charCodeAt(2),
    type.charCodeAt(3),
  ]);

  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, data.length, false);
  chunk.set(typeBytes, 4);
  chunk.set(data, 8);

  const crcData = new Uint8Array(4 + data.length);
  crcData.set(typeBytes);
  crcData.set(data, 4);
  const crc = crc32(crcData);
  view.setUint32(8 + data.length, crc, false);

  return chunk;
}

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;

  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Decodes any standard 8-bit, non-interlaced PNG (greyscale, RGB, with or without
 * alpha, any row filters, multiple IDAT chunks) to RGBA pixels.
 */
export function decodePNG(
  pngData: Uint8Array,
  onProgress?: PNGProgressCallback
): { pixels: Uint8Array; width: number; height: number } {
  onProgress?.("Parsing PNG structure", 0);

  const expectedSig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) {
    if (pngData[i] !== expectedSig[i]) {
      throw new Error("Invalid PNG signature");
    }
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let interlace = 0;
  const idat: Uint8Array[] = [];
  const view = new DataView(pngData.buffer, pngData.byteOffset, pngData.byteLength);

  while (offset + 8 <= pngData.length) {
    const length = view.getUint32(offset, false);
    const type = String.fromCharCode(
      pngData[offset + 4],
      pngData[offset + 5],
      pngData[offset + 6],
      pngData[offset + 7]
    );
    const data = pngData.subarray(offset + 8, offset + 8 + length);

    if (type === "IHDR") {
      const ihdr = new DataView(data.buffer, data.byteOffset, data.byteLength);
      width = ihdr.getUint32(0, false);
      height = ihdr.getUint32(4, false);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }

  if (idat.length === 0 || width === 0 || height === 0) {
    throw new Error("Invalid PNG: missing required chunks");
  }
  const channels = CHANNELS_BY_COLOR_TYPE[colorType];
  if (bitDepth !== 8 || !channels || interlace !== 0) {
    throw new Error("Unsupported PNG format (only 8-bit, non-interlaced, non-palette images)");
  }

  onProgress?.("Decompressing image data", 0);
  const compressed = idat.length === 1 ? idat[0] : concatBytes(idat);
  const raw = unzlibSync(compressed);
  onProgress?.("Decompressing image data", 100);

  const stride = width * channels;
  if (raw.length < height * (stride + 1)) {
    throw new Error("Invalid PNG: image data is truncated");
  }

  onProgress?.("Extracting pixel data", 0);
  const pixels = new Uint8Array(width * height * 4);
  let previous = new Uint8Array(stride);
  let current = new Uint8Array(stride);
  const updateInterval = Math.max(1, Math.floor(height / 100));

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    unfilterRow(
      raw[rowStart],
      raw.subarray(rowStart + 1, rowStart + 1 + stride),
      previous,
      current,
      channels
    );
    writeRGBA(current, pixels, y * width * 4, width, channels);
    [previous, current] = [current, previous];

    if (onProgress && y % updateInterval === 0) {
      onProgress("Extracting pixel data", Math.min(100, Math.floor((y / height) * 100)));
    }
  }

  onProgress?.("Extracting pixel data", 100);
  return { pixels, width, height };
}

const CHANNELS_BY_COLOR_TYPE: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 };

function unfilterRow(
  filter: number,
  row: Uint8Array,
  previous: Uint8Array,
  out: Uint8Array,
  bpp: number
): void {
  const n = row.length;
  switch (filter) {
    case 0:
      out.set(row);
      return;
    case 1:
      for (let i = 0; i < n; i++) out[i] = (row[i] + (i >= bpp ? out[i - bpp] : 0)) & 0xff;
      return;
    case 2:
      for (let i = 0; i < n; i++) out[i] = (row[i] + previous[i]) & 0xff;
      return;
    case 3:
      for (let i = 0; i < n; i++) {
        const left = i >= bpp ? out[i - bpp] : 0;
        out[i] = (row[i] + ((left + previous[i]) >> 1)) & 0xff;
      }
      return;
    case 4:
      for (let i = 0; i < n; i++) {
        const a = i >= bpp ? out[i - bpp] : 0;
        const b = previous[i];
        const c = i >= bpp ? previous[i - bpp] : 0;
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        out[i] = (row[i] + predictor) & 0xff;
      }
      return;
    default:
      throw new Error("Unsupported PNG filter type");
  }
}

function writeRGBA(
  row: Uint8Array,
  pixels: Uint8Array,
  start: number,
  width: number,
  channels: number
) {
  if (channels === 4) {
    pixels.set(row, start);
    return;
  }
  for (let x = 0, o = start; x < width; x++, o += 4) {
    if (channels === 3) {
      pixels[o] = row[x * 3];
      pixels[o + 1] = row[x * 3 + 1];
      pixels[o + 2] = row[x * 3 + 2];
      pixels[o + 3] = 255;
    } else {
      const grey = row[x * channels];
      pixels[o] = grey;
      pixels[o + 1] = grey;
      pixels[o + 2] = grey;
      pixels[o + 3] = channels === 2 ? row[x * 2 + 1] : 255;
    }
  }
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/**
 * Encodes RGBA pixels as a compressed RGB PNG (alpha dropped), the way an ordinary
 * photo is stored. Rows use the Sub filter, which suits photographs.
 */
export function encodeCompressedRGBPNG(
  pixels: Uint8Array,
  width: number,
  height: number
): Uint8Array {
  const stride = width * 3;
  const filtered = new Uint8Array(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    filtered[rowStart] = 1;
    let src = y * width * 4;
    for (let x = 0; x < width; x++, src += 4) {
      const o = rowStart + 1 + x * 3;
      for (let c = 0; c < 3; c++) {
        const left = x > 0 ? pixels[src - 4 + c] : 0;
        filtered[o + c] = (pixels[src + c] - left) & 0xff;
      }
    }
  }

  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width, false);
  ihdrView.setUint32(4, height, false);
  ihdr[8] = 8;
  ihdr[9] = 2;

  return concatBytes([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    createChunk("IHDR", ihdr),
    createChunk("IDAT", zlibSync(filtered, { level: 6 })),
    createChunk("IEND", new Uint8Array(0)),
  ]);
}
