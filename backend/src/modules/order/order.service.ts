import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateOrderDto, UpdateOrderStatusDto, QueryOrderDto } from './dto/order.dto';
import { PaginatedResponse } from '../../common/interfaces';
import { Order, OrderStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOrderDto): Promise<Order> {
    if (dto.items.length === 0) {
      throw new BadRequestException('订单项不能为空');
    }

    const totalAmount = dto.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const orderNo = `ORD${Date.now()}${uuidv4().slice(0, 8).toUpperCase()}`;

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNo,
          userId: dto.userId,
          totalAmount,
          address: dto.address,
          remark: dto.remark,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: { include: { product: { select: { id: true, name: true, images: true } } } },
          user: { select: { id: true, username: true, nickname: true } },
        },
      });

      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            sales: { increment: item.quantity },
          },
        });
      }

      return order;
    });
  }

  async findAll(query: QueryOrderDto): Promise<PaginatedResponse<Order>> {
    const { page, pageSize, orderNo, status, userId } = query;
    const where = {
      ...(orderNo ? { orderNo: { contains: orderNo } } : {}),
      ...(status ? { status } : {}),
      ...(userId !== undefined ? { userId } : {}),
    };

    const [total, list] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          items: { include: { product: { select: { id: true, name: true, images: true } } } },
          user: { select: { id: true, username: true, nickname: true } },
        },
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

  async findOne(id: number): Promise<Order> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, username: true, nickname: true, phone: true } },
      },
    });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    return order;
  }

  async updateStatus(id: number, dto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.findOne(id);
    this.validateStatusTransition(order.status, dto.status);

    const updateData: Record<string, unknown> = { status: dto.status };
    if (dto.status === OrderStatus.PAID) updateData.paidAt = new Date();
    if (dto.status === OrderStatus.SHIPPED) updateData.shippedAt = new Date();
    if (dto.status === OrderStatus.COMPLETED) updateData.completedAt = new Date();

    return this.prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        items: { include: { product: { select: { id: true, name: true } } } },
      },
    });
  }

  async remove(id: number): Promise<{ id: number }> {
    const order = await this.findOne(id);
    if (order.status !== OrderStatus.CANCELLED && order.status !== OrderStatus.COMPLETED) {
      throw new BadRequestException('只能删除已取消或已完成的订单');
    }
    await this.prisma.order.delete({ where: { id } });
    return { id };
  }

  private validateStatusTransition(current: OrderStatus, next: OrderStatus): void {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PAID, OrderStatus.CANCELLED],
      [OrderStatus.PAID]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.COMPLETED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    if (!validTransitions[current].includes(next)) {
      throw new BadRequestException(`订单状态不允许从 ${current} 变更为 ${next}`);
    }
  }
}
