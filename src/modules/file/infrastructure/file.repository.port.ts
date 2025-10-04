import { File } from '../domain/file.entity';

/**
 * File repository port (interface)
 * Defines the contract for file data persistence
 */
export interface FileRepositoryPort {
  /**
   * Create a new file record
   * @param file - File data to create
   * @returns Created file entity
   */
  create(file: Partial<File>): Promise<File>;

  /**
   * Find a file by ID
   * @param id - File ID
   * @returns File entity or null if not found
   */
  findById(id: string): Promise<File | null>;

  /**
   * Find all files with optional filters
   * @param options - Query options (pagination, filters)
   * @returns Array of file entities
   */
  findAll(options?: {
    skip?: number;
    take?: number;
    uploadedById?: string;
  }): Promise<[File[], number]>;

  /**
   * Delete a file record
   * @param id - File ID to delete
   * @returns True if deleted successfully
   */
  delete(id: string): Promise<boolean>;
}
