import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { StorageInterface } from './storage.interface';

/**
 * AWS S3 storage implementation
 * Stores files in Amazon S3 bucket
 */
@Injectable()
export class S3StorageService implements StorageInterface {
  private readonly logger = new Logger(S3StorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly region: string;
  private readonly useSignedUrls: boolean;

  constructor(private readonly configService: ConfigService) {
    this.region = this.configService.get<string>('file.s3Region', 'us-east-1');
    this.bucketName = this.configService.get<string>(
      'file.s3Bucket',
      'thainews-uploads',
    );
    this.useSignedUrls = this.configService.get<boolean>(
      'file.s3UseSignedUrls',
      false,
    );

    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.configService.get<string>('file.s3AccessKeyId', ''),
        secretAccessKey: this.configService.get<string>(
          'file.s3SecretAccessKey',
          '',
        ),
      },
    });
  }

  /**
   * Upload a file to S3
   * @param file - File buffer
   * @param filename - Unique filename to store
   * @param mimeType - MIME type of the file
   * @returns Object containing S3 key and URL of uploaded file
   */
  async upload(
    file: Buffer,
    filename: string,
    mimeType: string,
  ): Promise<{ path: string; url: string }> {
    const key = `uploads/${filename}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file,
        ContentType: mimeType,
        // Make file publicly readable if not using signed URLs
        ACL: this.useSignedUrls ? undefined : 'public-read',
      });

      await this.s3Client.send(command);
      const url = await this.getUrl(key);

      this.logger.log(`File uploaded to S3: ${key}`);

      return {
        path: key,
        url,
      };
    } catch (error) {
      this.logger.error(
        `Failed to upload file to S3: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to upload file to S3: ${error.message}`);
    }
  }

  /**
   * Delete a file from S3
   * @param key - S3 object key to delete
   * @returns True if deleted successfully
   */
  async delete(key: string): Promise<boolean> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
      this.logger.log(`File deleted from S3: ${key}`);
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to delete file from S3: ${error.message}`,
        error.stack,
      );
      return false;
    }
  }

  /**
   * Get public or signed URL for a file
   * @param key - S3 object key
   * @returns URL to access the file
   */
  async getUrl(key: string): Promise<string> {
    if (this.useSignedUrls) {
      // Generate signed URL valid for 1 hour
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      return await getSignedUrl(this.s3Client, command, { expiresIn: 3600 });
    } else {
      // Return public URL
      return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
    }
  }
}
