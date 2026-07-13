import multer from 'multer';

const MAX_FILE_SIZE_MB = 15;
const MAX_FILES_PER_REPORT = 10;

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed'));
  }
  cb(null, true);
}

// Reports can have multiple pages/images (e.g. a multi-page lab report).
export const uploadReportImages = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: MAX_FILES_PER_REPORT },
}).array('images', MAX_FILES_PER_REPORT);
