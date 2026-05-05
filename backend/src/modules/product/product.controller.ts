import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductService } from './product.service';
import {
  CreateProductDto,
  UpdateProductDto,
  QueryProductDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/product.dto';
import { RequirePermissions } from '../../common/decorators';

@ApiTags('商品管理')
@ApiBearerAuth()
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @RequirePermissions('product:create')
  @ApiOperation({ summary: '创建商品' })
  create(@Body() dto: CreateProductDto) {
    return this.productService.createProduct(dto);
  }

  @Get()
  @RequirePermissions('product:read')
  @ApiOperation({ summary: '获取商品列表' })
  findAll(@Query() query: QueryProductDto) {
    return this.productService.findAllProducts(query);
  }

  @Get(':id')
  @RequirePermissions('product:read')
  @ApiOperation({ summary: '获取商品详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOneProduct(id);
  }

  @Put(':id')
  @RequirePermissions('product:update')
  @ApiOperation({ summary: '更新商品' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) {
    return this.productService.updateProduct(id, dto);
  }

  @Patch(':id/status')
  @RequirePermissions('product:update')
  @ApiOperation({ summary: '上架/下架商品' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status', ParseIntPipe) status: number,
  ) {
    return this.productService.updateProductStatus(id, status);
  }

  @Delete(':id')
  @RequirePermissions('product:delete')
  @ApiOperation({ summary: '删除商品' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productService.removeProduct(id);
  }

  // ==================== 分类接口 ====================

  @Post('categories')
  @RequirePermissions('product:create')
  @ApiOperation({ summary: '创建商品分类' })
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.productService.createCategory(dto);
  }

  @Get('categories/tree')
  @RequirePermissions('product:read')
  @ApiOperation({ summary: '获取分类树' })
  findAllCategories() {
    return this.productService.findAllCategories();
  }

  @Put('categories/:id')
  @RequirePermissions('product:update')
  @ApiOperation({ summary: '更新分类' })
  updateCategory(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return this.productService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @RequirePermissions('product:delete')
  @ApiOperation({ summary: '删除分类' })
  removeCategory(@Param('id', ParseIntPipe) id: number) {
    return this.productService.removeCategory(id);
  }
}
