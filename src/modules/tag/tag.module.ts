import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tag } from './domain/tag.entity';
import { TagService } from './tag.service';
import { TagController } from './tag.controller';
import { TagTypeOrmRepository } from './infrastructure/tag.typeorm.repository';

/**
 * Tag Module
 * Configures tag-related components following Hexagonal Architecture
 * Provides dependency injection for repository port and service
 */
@Module({
  imports: [TypeOrmModule.forFeature([Tag])],
  controllers: [TagController],
  providers: [
    TagService,
    {
      provide: 'TagRepositoryPort',
      useClass: TagTypeOrmRepository,
    },
  ],
  exports: [TagService],
})
export class TagModule {}
