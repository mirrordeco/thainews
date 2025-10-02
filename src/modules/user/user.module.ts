import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './domain/user.entity';
import { Role } from './domain/role.entity';
import { Status } from './domain/status.entity';
import { UserRepository } from './infrastructure/user.typeorm.repository';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Status])],
  providers: [UserRepository],
  exports: [UserRepository, TypeOrmModule],
})
export class UserModule {}
