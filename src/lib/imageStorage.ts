import { promises as fs } from 'fs';
import path from 'path';
import { put } from '@vercel/blob';
import { UploadedImage } from '@/types';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export function isAllowedImageType(type: string) {
  return ALLOWED_TYPES.has(type);
}

function getExtension(type: string, originalName: string) {
  const fromName = path.extname(originalName).toLowerCase();

  if (fromName) {
    return fromName;
  }

  switch (type) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'image/gif':
      return '.gif';
    default:
      return '.bin';
  }
}

function getUploadFilename(file: File) {
  const extension = getExtension(file.type, file.name);
  return `${Date.now()}-${crypto.randomUUID()}${extension}`;
}

async function uploadToLocal(file: File): Promise<UploadedImage> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = getUploadFilename(file);

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

  return {
    src: `/uploads/${filename}`,
    storage: 'local',
  };
}

async function uploadToBlob(file: File): Promise<UploadedImage> {
  const filename = `products/${getUploadFilename(file)}`;
  const blob = await put(filename, file, {
    access: 'public',
    addRandomSuffix: false,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  return {
    src: blob.url,
    storage: 'blob',
  };
}

export async function uploadProductImage(file: File): Promise<UploadedImage> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return uploadToBlob(file);
  }

  return uploadToLocal(file);
}
