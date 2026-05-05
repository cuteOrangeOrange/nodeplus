import { IsString, IsNotEmpty, IsOptional, IsInt, IsEnum, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PermissionType } from '@prisma/client';

export class CreatePermissionDto {
  @ApiProperty({ description: '权限名称' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string = '';

  @ApiProperty({ description: '权限编码' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  code: string = '';

  @ApiProperty({ description: '权限类型', enum: PermissionType })
  @IsEnum(PermissionType)
  type: PermissionType = PermissionType.MENU;

  @ApiPropertyOptional({ description: '父级ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  parentId?: number;

  @ApiPropertyOptional({ description: '路由路径' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  path?: string;

  @ApiPropertyOptional({ description: '图标' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  icon?: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sort?: number;
}

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}
