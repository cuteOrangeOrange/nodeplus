import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsNumber,
  IsArray,
  IsEnum,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { OrderStatus } from '@prisma/client';
import { PaginationDto } from '../../../common/dto';

export class OrderItemDto {
  @ApiProperty({ description: '商品ID' })
  @IsInt()
  @Type(() => Number)
  productId: number = 0;

  @ApiProperty({ description: '数量' })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  quantity: number = 1;

  @ApiProperty({ description: '单价' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  price: number = 0;
}

export class CreateOrderDto {
  @ApiProperty({ description: '用户ID' })
  @IsInt()
  @Type(() => Number)
  userId: number = 0;

  @ApiProperty({ description: '订单项', type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[] = [];

  @ApiPropertyOptional({ description: '收货地址' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  remark?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ description: '订单状态', enum: OrderStatus })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status: OrderStatus = OrderStatus.PENDING;
}

export class QueryOrderDto extends PaginationDto {
  @ApiPropertyOptional({ description: '订单号' })
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiPropertyOptional({ description: '订单状态', enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ description: '用户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  userId?: number;
}
