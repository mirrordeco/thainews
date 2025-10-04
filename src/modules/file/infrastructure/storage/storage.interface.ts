/**
 * Storage interface for file upload adapters
 * Supports multiple storage backends (local, S3, etc.)
 */
export interface StorageInterface {
  /**
   * Upload a file to storage
   * @param file - File buffer
   * @param filename - Unique filename to store
   * @param mimeType - MIME type of the file
   * @returns Object containing path and URL of uploaded file
   */
  upload(
    file: Buffer,
    filename: string,
    mimeType: string,
  ): Promise<{ path: string; url: string }>;

  /**
   * Delete a file from storage
   * @param path - File path or key to delete
   * @returns True if deleted successfully
   */
  delete(path: string): Promise<boolean>;

  /**
   * Get public URL for a file
   * @param path - File path or key
   * @returns Public URL to access the file
   */
  getUrl(path: string): string | Promise<string>;
}
