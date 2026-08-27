import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller.js';
import { upload } from '../middleware/upload.js';
import { authenticate, attachUser } from '../middleware/auth.js';

const router = Router();

router.post('/uploads/image', authenticate, attachUser, upload.single('image'), uploadController.uploadImage);

export default router;
