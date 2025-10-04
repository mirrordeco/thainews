import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Req,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FileService } from './file.service';
import { UploadFileDto } from './dto/upload-file.dto';
import { UploadMultipleFilesDto } from './dto/upload-multiple-files.dto';
import { FileResponseDto } from './dto/file-response.dto';
import { QueryFileDto } from './dto/query-file.dto';
import { plainToClass } from 'class-transformer';

/**
 * File upload controller
 * Handles file upload, retrieval, and deletion
 */
@ApiTags('Files')
@ApiBearerAuth()
@Controller({
  path: 'files',
  version: '1',
})
export class FileController {
  constructor(private readonly fileService: FileService) {}

  /**
   * Upload a single file
   */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadFileDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'File uploaded successfully',
    type: FileResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid file or file too large',
  })
  async uploadFile(@Req() req: any): Promise<FileResponseDto> {
    const data = await req.file();

    if (!data) {
      throw new BadRequestException('No file uploaded');
    }

    const buffer = await data.toBuffer();

    const uploadedFile = await this.fileService.uploadFile(
      buffer,
      data.filename,
      data.mimetype,
      req.user.id,
    );

    return plainToClass(FileResponseDto, uploadedFile, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Upload multiple files
   */
  @Post('upload-multiple')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload multiple files (max 10)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadMultipleFilesDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Files uploaded successfully',
    type: [FileResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid files or too many files',
  })
  async uploadMultipleFiles(@Req() req: any): Promise<FileResponseDto[]> {
    const parts = req.files();
    const fileData: Array<{
      buffer: Buffer;
      originalName: string;
      mimeType: string;
    }> = [];

    for await (const part of parts) {
      const buffer = await part.toBuffer();
      fileData.push({
        buffer,
        originalName: part.filename,
        mimeType: part.mimetype,
      });
    }

    if (fileData.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    const uploadedFiles = await this.fileService.uploadMultipleFiles(
      fileData,
      req.user.id,
    );

    return uploadedFiles.map((file) =>
      plainToClass(FileResponseDto, file, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /**
   * Get file metadata by ID
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get file metadata by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File metadata retrieved successfully',
    type: FileResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'File not found',
  })
  async getFile(@Param('id') id: string): Promise<FileResponseDto> {
    const file = await this.fileService.getFile(id);

    return plainToClass(FileResponseDto, file, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Get all files with pagination
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all files with pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Files retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { $ref: '#/components/schemas/FileResponseDto' },
        },
        total: { type: 'number', example: 100 },
        skip: { type: 'number', example: 0 },
        take: { type: 'number', example: 20 },
      },
    },
  })
  async getFiles(@Query() query: QueryFileDto) {
    const { files, total } = await this.fileService.getFiles(
      query.skip,
      query.take,
      query.userId,
    );

    return {
      files: files.map((file) =>
        plainToClass(FileResponseDto, file, {
          excludeExtraneousValues: true,
        }),
      ),
      total,
      skip: query.skip,
      take: query.take,
    };
  }

  /**
   * Delete a file
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a file (owner or admin only)',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'File deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'File not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'No permission to delete this file',
  })
  async deleteFile(@Param('id') id: string, @Req() req: any): Promise<void> {
    const isAdmin = req.user.role?.name === 'admin';
    await this.fileService.deleteFile(id, req.user.id, isAdmin);
  }
}
