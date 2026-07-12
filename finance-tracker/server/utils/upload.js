import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

// Resolve directory name for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Setup local uploads folder directory check (absolute path to server/uploads)
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer Storage Configuration
// Using memory storage so we can buffer to local disk or pipe to Cloudinary
const storage = multer.memoryStorage();

// File filter (Only allow images)
const fileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|webp/;
  const mimetype = filetypes.test(file.mimetype);
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Only image files (jpeg, jpg, png, webp) are allowed!'));
};

export const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limit size: 5MB
  fileFilter: fileFilter,
});

// Configure Cloudinary helper
const isCloudinaryConfigured = () => {
  const name = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const key = (process.env.CLOUDINARY_API_KEY || '').trim();
  const secret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  return (
    name && !name.includes('your_') &&
    key && !key.includes('your_') &&
    secret && !secret.includes('your_')
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    api_key: (process.env.CLOUDINARY_API_KEY || '').trim(),
    api_secret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  });
}

// Helper function to upload file buffer
export const uploadFile = async (file) => {
  if (!file) return null;

  // 1. Cloudinary upload if configured
  if (isCloudinaryConfigured()) {
    try {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'finance_tracker_profiles',
            allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
            transformation: [{ width: 300, height: 300, crop: 'limit' }],
          },
          (error, result) => {
            if (error) {
              console.error('Cloudinary Upload Error:', error);
              reject(error);
            } else {
              resolve(result.secure_url);
            }
          }
        );
        uploadStream.end(file.buffer);
      });
    } catch (error) {
      console.error('Cloudinary stream upload failed, falling back to local', error);
    }
  }

  // 2. Local fallback upload
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const ext = path.extname(file.originalname).toLowerCase();
  const filename = `profile-${uniqueSuffix}${ext}`;
  const filePath = path.join(uploadsDir, filename);

  // Write file buffer to local disk
  fs.writeFileSync(filePath, file.buffer);
  
  // Return server URL path
  const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 5000}`;
  return `${host}/uploads/${filename}`;
};
