const { cloudinary, configured } = require('../config/cloudinary');
const { ApiError } = require('../utils/helpers');

// Uploads a multer memory file. Uses Cloudinary when configured.
// In development without Cloudinary it falls back to an inline data URI so the app still works locally.
exports.uploadFile = async (file, folder = 'pet-healthcare') => {
  const meta = { name: file.originalname, mimeType: file.mimetype };
  if (configured) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'auto' }, (e, r) => (e ? reject(e) : resolve(r)));
      stream.end(file.buffer);
    });
    return { ...meta, url: result.secure_url, publicId: result.public_id };
  }
  if (process.env.NODE_ENV === 'production') {
    throw new ApiError(500, 'File storage is not configured. Set the CLOUDINARY_* environment variables.');
  }
  return { ...meta, url: `data:${file.mimetype};base64,${file.buffer.toString('base64')}` };
};

exports.deleteFile = async (publicId) => {
  if (!configured || !publicId) return;
  try { await cloudinary.uploader.destroy(publicId, { resource_type: 'image' }); } catch { /* best effort */ }
};
