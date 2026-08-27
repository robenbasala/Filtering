import path from 'path';
import { env } from '../config/env.js';

export function getUploadedFileUrl(filename) {
  return `${env.apiUrl}/uploads/${filename}`;
}

export function processUploadedFile(file) {
  const url = getUploadedFileUrl(file.filename);
  return {
    url,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    mimetype: file.mimetype,
  };
}

// Future: swap this implementation for S3 upload
export async function storeFile(file) {
  return processUploadedFile(file);
}
