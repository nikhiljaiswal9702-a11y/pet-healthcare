const multer = require('multer');
const { ApiError } = require('../utils/helpers');

// Vercel serverless request bodies are limited to ~4.5MB, so keep files under 4MB.
const limits = { fileSize: 4 * 1024 * 1024, files: 5 };
const storage = multer.memoryStorage();
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const docTypes = [...imageTypes, 'application/pdf'];

const filter = (allowed) => (req, file, cb) =>
  allowed.includes(file.mimetype) ? cb(null, true) : cb(new ApiError(400, 'Unsupported file type'));

exports.image = multer({ storage, limits, fileFilter: filter(imageTypes) });
exports.documents = multer({ storage, limits, fileFilter: filter(docTypes) });
