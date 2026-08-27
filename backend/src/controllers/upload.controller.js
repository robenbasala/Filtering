import * as uploadService from '../services/upload.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const result = await uploadService.storeFile(req.file);
  res.json(result);
});
