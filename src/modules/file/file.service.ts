import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { StorageFactory } from './infrastructure/storage/storage.factory';
import { File } from './domain/file.entity';
import * as crypto from 'crypto';
import * as path from 'path';

/**
 * File service handling file upload business logic
 * Supports multiple storage backends via factory pattern
 */
@Injectable()
export class FileService {
  private readonly logger = new Logger(FileService.name);
  private readonly maxFileSize: number;
  private readonly maxFiles: number;
  private readonly allowedMimeTypes: string[];

  constructor(
    @InjectRepository(File)
    private readonly fileRepository: Repository<File>,
    private readonly storageFactory: StorageFactory,
    private readonly configService: ConfigService,
  ) {
    this.maxFileSize = this.configService.get<number>(
      'file.maxFileSize',
      10485760,
    );
    this.maxFiles = this.configService.get<number>('file.maxFiles', 10);
    this.allowedMimeTypes = this.configService.get<string[]>(
      'file.allowedMimeTypes',
      [],
    );
  }

  /**
   * Upload a single file
   * @param fileBuffer - File buffer
   * @param originalName - Original filename
   * @param mimeType - MIME type
   * @param userId - ID of user uploading the file
   * @returns Created file entity
   */
  async uploadFile(
    fileBuffer: Buffer,
    originalName: string,
    mimeType: string,
    userId: string,
  ): Promise<File> {
    // Validate file
    this.validateFile(fileBuffer, mimeType);

    // Generate unique filename
    const filename = this.generateFilename(originalName);

    // Get storage service and upload
    const storageService = this.storageFactory.getStorageService();
    const { path: filePath, url } = await storageService.upload(
      fileBuffer,
      filename,
      mimeType,
    );

    // Create database record
    const file = this.fileRepository.create({
      originalName,
      filename,
      mimeType,
      size: fileBuffer.length,
      path: filePath,
      url,
      uploadedById: userId,
    });
    await this.fileRepository.save(file);

    this.logger.log(
      `File uploaded successfully: ${filename} by user ${userId}`,
    );

    return file;
  }

  /**
   * Upload multiple files
   * @param files - Array of file objects
   * @param userId - ID of user uploading the files
   * @returns Array of created file entities
   */
  async uploadMultipleFiles(
    files: Array<{ buffer: Buffer; originalName: string; mimeType: string }>,
    userId: string,
  ): Promise<File[]> {
    if (files.length > this.maxFiles) {
      throw new BadRequestException(
        `Cannot upload more than ${this.maxFiles} files at once`,
      );
    }

    const uploadedFiles: File[] = [];

    for (const file of files) {
      const uploadedFile = await this.uploadFile(
        file.buffer,
        file.originalName,
        file.mimeType,
        userId,
      );
      uploadedFiles.push(uploadedFile);
    }

    return uploadedFiles;
  }

  /**
   * Get file by ID
   * @param id - File ID
   * @returns File entity
   */
  async getFile(id: string): Promise<File> {
    const file = await this.fileRepository.findOne({
      where: { id },
      relations: ['uploadedBy'],
    });

    if (!file) {
      throw new NotFoundException(`File with ID ${id} not found`);
    }

    return file;
  }

  /**
   * Get all files with pagination
   * @param skip - Number of records to skip
   * @param take - Number of records to take
   * @param userId - Optional user ID to filter by
   * @returns Array of files and total count
   */
  async getFiles(
    skip = 0,
    take = 20,
    userId?: string,
  ): Promise<{ files: File[]; total: number }> {
    const query = this.fileRepository.createQueryBuilder('file');

    if (userId) {
      query.where('file.uploadedById = :uploadedById', {
        uploadedById: userId,
      });
    }

    query.skip(skip).take(take).orderBy('file.createdAt', 'DESC');

    const [files, total] = await query.getManyAndCount();

    return { files, total };
  }

  /**
   * Delete a file
   * @param id - File ID
   * @param userId - ID of user requesting deletion
   * @param isAdmin - Whether user is admin
   */
  async deleteFile(id: string, userId: string, isAdmin = false): Promise<void> {
    const file = await this.getFile(id);

    // Check permissions - only owner or admin can delete
    if (file.uploadedById !== userId && !isAdmin) {
      throw new ForbiddenException(
        'You do not have permission to delete this file',
      );
    }

    // Delete from storage
    const storageService = this.storageFactory.getStorageService();
    await storageService.delete(file.path);

    // Delete from database (soft delete)
    await this.fileRepository.softDelete(id);

    this.logger.log(`File deleted: ${file.filename} by user ${userId}`);
  }

  /**
   * Validate file size and MIME type
   * @param fileBuffer - File buffer
   * @param mimeType - MIME type
   * @throws BadRequestException if validation fails
   */
  private validateFile(fileBuffer: Buffer, mimeType: string): void {
    // Check file size
    if (fileBuffer.length > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.maxFileSize} bytes`,
      );
    }

    // Check MIME type
    if (
      this.allowedMimeTypes.length > 0 &&
      !this.allowedMimeTypes.includes(mimeType)
    ) {
      throw new BadRequestException(
        `File type ${mimeType} is not allowed. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }
  }

  /**
   * Generate unique filename
   * @param originalName - Original filename
   * @returns Unique filename with original extension
   */
  private generateFilename(originalName: string): string {
    const ext = path.extname(originalName);
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    return `${timestamp}-${randomString}${ext}`;
  }
}
