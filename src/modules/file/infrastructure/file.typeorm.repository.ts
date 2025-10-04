import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { File } from '../domain/file.entity';
import { FileRepositoryPort } from './file.repository.port';

/**
 * TypeORM implementation of FileRepositoryPort
 * Handles file entity persistence using TypeORM
 */
@Injectable()
export class FileTypeormRepository implements FileRepositoryPort {
  constructor(
    @InjectRepository(File)
    private readonly fileRepository: Repository<File>,
  ) {}

  /**
   * Create a new file record
   * @param fileData - File data to create
   * @returns Created file entity
   */
  async create(fileData: Partial<File>): Promise<File> {
    const file = this.fileRepository.create(fileData);
    return await this.fileRepository.save(file);
  }

  /**
   * Find a file by ID
   * @param id - File ID
   * @returns File entity or null if not found
   */
  async findById(id: string): Promise<File | null> {
    return await this.fileRepository.findOne({
      where: { id },
      relations: ['uploadedBy'],
    });
  }

  /**
   * Find all files with optional filters
   * @param options - Query options (pagination, filters)
   * @returns Array of file entities and total count
   */
  async findAll(options?: {
    skip?: number;
    take?: number;
    uploadedById?: string;
  }): Promise<[File[], number]> {
    const query = this.fileRepository.createQueryBuilder('file');

    if (options?.uploadedById) {
      query.where('file.uploadedById = :uploadedById', {
        uploadedById: options.uploadedById,
      });
    }

    if (options?.skip !== undefined) {
      query.skip(options.skip);
    }

    if (options?.take !== undefined) {
      query.take(options.take);
    }

    query.orderBy('file.createdAt', 'DESC');

    return await query.getManyAndCount();
  }

  /**
   * Delete a file record (soft delete)
   * @param id - File ID to delete
   * @returns True if deleted successfully
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.fileRepository.softDelete(id);
    return result.affected ? result.affected > 0 : false;
  }
}
