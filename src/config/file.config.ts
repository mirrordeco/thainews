import { registerAs } from '@nestjs/config';

/**
 * File upload configuration
 * Supports both local and S3 storage
 */
export default registerAs('file', () => ({
  // Storage driver: 'local' or 's3'
  driver: process.env.FILE_DRIVER || 'local',

  // Local storage configuration
  uploadPath: process.env.FILE_UPLOAD_PATH || 'uploads',

  // File upload limits
  maxFileSize: parseInt(process.env.FILE_MAX_SIZE || '10485760', 10), // 10MB default
  maxFiles: parseInt(process.env.FILE_MAX_FILES || '10', 10), // 10 files default

  // Allowed MIME types
  allowedMimeTypes: [
    // Images
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    // Documents
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    // Videos
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/x-msvideo',
    // Archives
    'application/zip',
    'application/x-rar-compressed',
  ],

  // S3 configuration
  s3AccessKeyId: process.env.ACCESS_KEY_ID,
  s3SecretAccessKey: process.env.SECRET_ACCESS_KEY,
  s3Region: process.env.AWS_S3_REGION || 'us-east-1',
  s3Bucket: process.env.AWS_DEFAULT_S3_BUCKET,
  s3UseSignedUrls: process.env.AWS_S3_USE_SIGNED_URLS === 'true',
}));
