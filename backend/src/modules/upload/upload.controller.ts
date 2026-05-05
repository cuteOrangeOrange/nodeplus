import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  ParseIntPipe,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';
import { UploadService } from './upload.service';
import { RequirePermissions } from '../../common/decorators';

const uploadDir = process.env.UPLOAD_DIR || './uploads';

const multerStorage = diskStorage({
  destination: uploadDir,
  filename: (_req, file, callback) => {
    const uniqueSuffix = uuidv4();
    const ext = extname(file.originalname);
    callback(null, `${uniqueSuffix}${ext}`);
  },
});

const imageFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new BadRequestException('不支持的文件类型'), false);
  }
};

@ApiTags('文件上传')
@ApiBearerAuth()
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('single')
  @RequirePermissions('upload:create')
  @ApiOperation({ summary: '上传单个文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multerStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: Number(process.env.UPLOAD_MAX_SIZE) || 10485760 },
    }),
  )
  async uploadSingle(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    if (!file) {
      throw new BadRequestException('请选择文件');
    }
    const baseUrl = `${req.protocol}://${req.get('host') ?? 'localhost:3000'}`;
    return this.uploadService.saveFileRecord(file, baseUrl);
  }

  @Post('multiple')
  @RequirePermissions('upload:create')
  @ApiOperation({ summary: '批量上传文件（最多10个）' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string', format: 'binary' } },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: multerStorage,
      fileFilter: imageFileFilter,
      limits: { fileSize: Number(process.env.UPLOAD_MAX_SIZE) || 10485760 },
    }),
  )
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[], @Req() req: Request) {
    if (!files || files.length === 0) {
      throw new BadRequestException('请选择文件');
    }
    const baseUrl = `${req.protocol}://${req.get('host') ?? 'localhost:3000'}`;
    return this.uploadService.saveMultipleFileRecords(files, baseUrl);
  }

  @Get()
  @RequirePermissions('upload:read')
  @ApiOperation({ summary: '获取文件列表' })
  findAll(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('pageSize', ParseIntPipe) pageSize: number = 10,
  ) {
    return this.uploadService.findAll(page, pageSize);
  }

  @Delete(':id')
  @RequirePermissions('upload:delete')
  @ApiOperation({ summary: '删除文件记录' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.uploadService.remove(id);
  }
}
