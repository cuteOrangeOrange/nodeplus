import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../common/prisma.service';
import { CreateUserDto, UpdateUserDto, QueryUserDto } from './dto/user.dto';
import { PaginatedResponse } from '../../common/interfaces';
import { User } from '@prisma/client';

type UserWithoutPassword = Omit<User, 'password'>;

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto): Promise<UserWithoutPassword> {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ username: dto.username }, { email: dto.email }],
      },
    });

    if (existing) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        email: dto.email,
        password: hashedPassword,
        nickname: dto.nickname,
        phone: dto.phone,
        roleId: dto.roleId,
      },
    });

    const { password: _, ...result } = user;
    void _;
    return result;
  }

  async findAll(query: QueryUserDto): Promise<PaginatedResponse<UserWithoutPassword>> {
    const { page, pageSize, username, status } = query;
    const where = {
      ...(username ? { username: { contains: username } } : {}),
      ...(status !== undefined ? { status } : {}),
    };

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { role: { select: { id: true, name: true, code: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const list = users.map(({ password: _, ...user }) => {
      void _;
      return user;
    });

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: number): Promise<UserWithoutPassword> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { role: { select: { id: true, name: true, code: true } } },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const { password: _, ...result } = user;
    void _;
    return result;
  }

  async update(id: number, dto: UpdateUserDto): Promise<UserWithoutPassword> {
    await this.findOne(id);

    const data: Record<string, unknown> = {};
    if (dto.username !== undefined) data.username = dto.username;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.nickname !== undefined) data.nickname = dto.nickname;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.roleId !== undefined) data.roleId = dto.roleId;
    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, 10);
    }

    const user = await this.prisma.user.update({
      where: { id },
      data,
    });

    const { password: _, ...result } = user;
    void _;
    return result;
  }

  async updateStatus(id: number, status: number): Promise<UserWithoutPassword> {
    await this.findOne(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: { status },
    });
    const { password: _, ...result } = user;
    void _;
    return result;
  }

  async remove(id: number): Promise<{ id: number }> {
    await this.findOne(id);
    await this.prisma.user.delete({ where: { id } });
    return { id };
  }
}
