import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateProductDto,
  UpdateProductDto,
  QueryProductDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/product.dto';
import { PaginatedResponse } from '../../common/interfaces';
import { Product, Category } from '@prisma/client';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  // ==================== 商品 CRUD ====================

  async createProduct(dto: CreateProductDto): Promise<Product> {
    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        stock: dto.stock,
        categoryId: dto.categoryId,
        images: dto.images ?? [],
      },
      include: { category: true },
    });
  }

  async findAllProducts(query: QueryProductDto): Promise<PaginatedResponse<Product>> {
    const { page, pageSize, name, categoryId, status } = query;
    const where = {
      ...(name ? { name: { contains: name } } : {}),
      ...(categoryId !== undefined ? { categoryId } : {}),
      ...(status !== undefined ? { status } : {}),
    };

    const [total, list] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: { select: { id: true, name: true } } },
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

  async findOneProduct(id: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) {
      throw new NotFoundException('商品不存在');
    }
    return product;
  }

  async updateProduct(id: number, dto: UpdateProductDto): Promise<Product> {
    await this.findOneProduct(id);
    return this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.price !== undefined ? { price: dto.price } : {}),
        ...(dto.stock !== undefined ? { stock: dto.stock } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.images !== undefined ? { images: dto.images } : {}),
      },
      include: { category: true },
    });
  }

  async updateProductStatus(id: number, status: number): Promise<Product> {
    await this.findOneProduct(id);
    return this.prisma.product.update({
      where: { id },
      data: { status },
    });
  }

  async removeProduct(id: number): Promise<{ id: number }> {
    await this.findOneProduct(id);
    await this.prisma.product.delete({ where: { id } });
    return { id };
  }

  // ==================== 分类 CRUD ====================

  async createCategory(dto: CreateCategoryDto): Promise<Category> {
    return this.prisma.category.create({
      data: {
        name: dto.name,
        parentId: dto.parentId,
        sort: dto.sort ?? 0,
      },
    });
  }

  async findAllCategories(): Promise<Category[]> {
    const categories = await this.prisma.category.findMany({
      orderBy: [{ sort: 'asc' }, { createdAt: 'asc' }],
      include: { children: true },
    });
    return this.buildCategoryTree(categories);
  }

  async updateCategory(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('分类不存在');
    }
    return this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.parentId !== undefined ? { parentId: dto.parentId } : {}),
        ...(dto.sort !== undefined ? { sort: dto.sort } : {}),
      },
    });
  }

  async removeCategory(id: number): Promise<{ id: number }> {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('分类不存在');
    }
    const productCount = await this.prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      throw new NotFoundException('该分类下还有商品，无法删除');
    }
    await this.prisma.category.delete({ where: { id } });
    return { id };
  }

  private buildCategoryTree(categories: (Category & { children: Category[] })[]): Category[] {
    const rootCategories = categories.filter((c) => !c.parentId);
    return rootCategories;
  }
}
