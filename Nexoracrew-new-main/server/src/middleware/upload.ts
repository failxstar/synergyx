import multer from 'multer';
import { ALLOWED_RESUME_MIMES, MAX_RESUME_BYTES } from '../adapters/storage.js';

export const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
    fields: 20,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_RESUME_MIMES[file.mimetype]) {
      cb(new Error('Only PDF, DOC, and DOCX resume files are allowed.'));
      return;
    }
    cb(null, true);
  },
});
