import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './domain/user.entity';
import { Role } from './domain/role.entity';
import { Status } from './domain/status.entity';
import { UserRepository } from './infrastructure/user.typeorm.repository';
import { UserService } from './user.service';
import { UserController } from './user.controller';

/**
 * User Module
 * Provides user management functionality
 */
@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Status])],
  controllers: [UserController],
  providers: [UserRepository, UserService],
  exports: [UserRepository, UserService, TypeOrmModule],
})
export class UserModule {}
