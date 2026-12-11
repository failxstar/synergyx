import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

export const ALLOWED_RESUME_MIMES: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    // ZIP header PK\x03\x04
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  if (mimeType === 'application/msword') {
    // OLE2 header D0 CF 11 E0
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  }
  return false;
}

export interface StoredFileMetadata {
  fileKey: string;
  mimeType: string;
  sizeBytes: number;
}

export interface StorageAdapter {
  saveResume(buffer: Buffer, mimeType: string): Promise<StoredFileMetadata>;
  readResume(fileKey: string): Promise<Buffer>;
}

class LocalSafeStorageAdapter implements StorageAdapter {
  private readonly baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = path.resolve(baseDir);
  }

  async saveResume(buffer: Buffer, mimeType: string): Promise<StoredFileMetadata> {
    const ext = ALLOWED_RESUME_MIMES[mimeType];
    if (!ext) {
      throw new Error('Unsupported file MIME type.');
    }
    if (buffer.length > MAX_RESUME_BYTES) {
      throw new Error('File exceeds maximum allowed 5 MB limit.');
    }
    if (!validateMagicBytes(buffer, mimeType)) {
      throw new Error('File content does not match declared document format.');
    }

    await fs.mkdir(this.baseDir, { recursive: true });
    // Never trust client filename; generate random UUID key
    const safeKey = `resume-${crypto.randomUUID()}${ext}`;
    const targetPath = path.join(this.baseDir, safeKey);
    await fs.writeFile(targetPath, buffer);

    return {
      fileKey: safeKey,
      mimeType,
      sizeBytes: buffer.length,
    };
  }

  async readResume(fileKey: string): Promise<Buffer> {
    const cleanName = path.basename(fileKey);
    if (cleanName !== fileKey || !/^resume-[0-9a-f-]+\.(pdf|doc|docx)$/i.test(cleanName)) {
      throw new Error('Invalid file key.');
    }
    const targetPath = path.join(this.baseDir, cleanName);
    return fs.readFile(targetPath);
  }
}

class CloudinaryStorageAdapter implements StorageAdapter {
  async saveResume(buffer: Buffer, mimeType: string): Promise<StoredFileMetadata> {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new Error('Cloudinary storage credentials are not configured.');
    }
    if (!ALLOWED_RESUME_MIMES[mimeType] || !validateMagicBytes(buffer, mimeType)) {
      throw new Error('Invalid resume file format.');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `nexoracrew/resumes/resume-${crypto.randomUUID()}`;
    const toSign = `public_id=${publicId}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(buffer)], { type: mimeType }));
    form.append('api_key', env.CLOUDINARY_API_KEY);
    form.append('timestamp', String(timestamp));
    form.append('public_id', publicId);
    form.append('signature', signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/raw/upload`,
      { method: 'POST', body: form }
    );
    if (!res.ok) {
      throw new Error('Cloudinary upload failed.');
    }
    const data = (await res.json()) as { secure_url?: string };
    return {
      fileKey: data.secure_url || publicId,
      mimeType,
      sizeBytes: buffer.length,
    };
  }

  async readResume(fileKey: string): Promise<Buffer> {
    if (!fileKey.startsWith('https://res.cloudinary.com/')) {
      throw new Error('Invalid Cloudinary asset URL.');
    }
    const res = await fetch(fileKey);
    if (!res.ok) throw new Error('Unable to fetch stored resume.');
    return Buffer.from(await res.arrayBuffer());
  }
}

export function createStorageAdapter(): StorageAdapter {
  if (env.STORAGE_PROVIDER === 'cloudinary' && env.CLOUDINARY_CLOUD_NAME) {
    return new CloudinaryStorageAdapter();
  }
  return new LocalSafeStorageAdapter(env.UPLOAD_DIR);
}
