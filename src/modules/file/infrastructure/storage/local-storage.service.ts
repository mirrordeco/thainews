import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageInterface } from './storage.interface';
import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * Local file system storage implementation
 * Stores files in the local uploads directory
 */
@Injectable()
export class LocalStorageService implements StorageInterface {
  private readonly logger = new Logger(LocalStorageService.name);
  private readonly uploadPath: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.uploadPath = this.configService.get<string>(
      'file.uploadPath',
      'uploads',
    );
    const appPort = this.configService.get<number>('APP_PORT', 3000);
    this.baseUrl = `http://localhost:${appPort}`;

    // Ensure upload directory exists
    this.ensureUploadDirectory();
  }

  /**
   * Ensure upload directory exists
   * Creates the directory if it doesn't exist
   */
  private async ensureUploadDirectory(): Promise<void> {
    try {
      await fs.access(this.uploadPath);
    } catch {
      await fs.mkdir(this.uploadPath, { recursive: true });
      this.logger.log(`Created upload directory: ${this.uploadPath}`);
    }
  }

  /**
   * Upload a file to local storage
   * @param file - File buffer
   * @param filename - Unique filename to store
   * @param mimeType - MIME type of the file
   * @returns Object containing path and URL of uploaded file
   */
  async upload(
    file: Buffer,
    filename: string,
    mimeType: string,
  ): Promise<{ path: string; url: string }> {
    const filePath = path.join(this.uploadPath, filename);

    try {
      await fs.writeFile(filePath, file);
      const url = this.getUrl(filename);

      this.logger.log(`File uploaded successfully: ${filename}`);

      return {
        path: filePath,
        url,
      };
    } catch (error) {
      this.logger.error(`Failed to upload file: ${error.message}`, error.stack);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  /**
   * Delete a file from local storage
   * @param filePath - File path to delete
   * @returns True if deleted successfully
   */
  async delete(filePath: string): Promise<boolean> {
    try {
      await fs.unlink(filePath);
      this.logger.log(`File deleted successfully: ${filePath}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete file: ${error.message}`, error.stack);
      return false;
    }
  }

  /**
   * Get public URL for a file
   * @param filename - Filename or path
   * @returns Public URL to access the file
   */
  getUrl(filename: string): string {
    // Extract just the filename if full path is provided
    const name = path.basename(filename);
    return `${this.baseUrl}/uploads/${name}`;
  }
}
