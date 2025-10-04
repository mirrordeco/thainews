import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { File } from './domain/file.entity';
import { FileController } from './file.controller';
import { FileService } from './file.service';
import { LocalStorageService } from './infrastructure/storage/local-storage.service';
import { S3StorageService } from './infrastructure/storage/s3-storage.service';
import { StorageFactory } from './infrastructure/storage/storage.factory';

/**
 * File module
 * Handles file upload, storage, and management
 */
@Module({
  imports: [TypeOrmModule.forFeature([File]), ConfigModule],
  controllers: [FileController],
  providers: [
    FileService,
    LocalStorageService,
    S3StorageService,
    StorageFactory,
  ],
  exports: [FileService],
})
export class FileModule {}
