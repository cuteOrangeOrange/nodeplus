import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

export interface UploadedFileInfo {
  id: number;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
}

@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService) {}

  async saveFileRecord(file: Express.Multer.File, baseUrl: string): Promise<UploadedFileInfo> {
    const url = `${baseUrl}/uploads/${file.filename}`;

    const record = await this.prisma.fileRecord.create({
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url,
      },
    });

    return {
      id: record.id,
      filename: record.filename,
      originalName: record.originalName,
      mimetype: record.mimetype,
      size: record.size,
      url: record.url,
    };
  }

  async saveMultipleFileRecords(
    files: Express.Multer.File[],
    baseUrl: string,
  ): Promise<UploadedFileInfo[]> {
    const results: UploadedFileInfo[] = [];
    for (const file of files) {
      const record = await this.saveFileRecord(file, baseUrl);
      results.push(record);
    }
    return results;
  }

  async findAll(page: number, pageSize: number) {
    const [total, list] = await Promise.all([
      this.prisma.fileRecord.count(),
      this.prisma.fileRecord.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async remove(id: number): Promise<{ id: number }> {
    await this.prisma.fileRecord.delete({ where: { id } });
    return { id };
  }
}
