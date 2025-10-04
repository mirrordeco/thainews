import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageInterface } from './storage.interface';
import { LocalStorageService } from './local-storage.service';
import { S3StorageService } from './s3-storage.service';

/**
 * Storage factory to select appropriate storage service
 * Based on FILE_DRIVER configuration
 */
@Injectable()
export class StorageFactory {
  private readonly logger = new Logger(StorageFactory.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly localStorageService: LocalStorageService,
    private readonly s3StorageService: S3StorageService,
  ) {}

  /**
   * Get storage service based on configuration
   * @returns Storage service instance (Local or S3)
   */
  getStorageService(): StorageInterface {
    const driver = this.configService.get<string>('file.driver', 'local');

    this.logger.log(`Using storage driver: ${driver}`);

    switch (driver.toLowerCase()) {
      case 's3':
        return this.s3StorageService;
      case 'local':
      default:
        return this.localStorageService;
    }
  }
}
