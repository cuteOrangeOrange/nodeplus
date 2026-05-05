import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreatePermissionDto, UpdatePermissionDto } from './dto/permission.dto';
import { Permission } from '@prisma/client';

export interface PermissionTree extends Permission {
  children: PermissionTree[];
}

@Injectable()
export class PermissionService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePermissionDto): Promise<Permission> {
    const existing = await this.prisma.permission.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException('权限编码已存在');
    }

    return this.prisma.permission.create({
      data: {
        name: dto.name,
        code: dto.code,
        type: dto.type,
        parentId: dto.parentId,
        path: dto.path,
        icon: dto.icon,
        sort: dto.sort ?? 0,
      },
    });
  }

  async findAll(): Promise<PermissionTree[]> {
    const permissions = await this.prisma.permission.findMany({
      orderBy: [{ sort: 'asc' }, { createdAt: 'asc' }],
    });
    return this.buildTree(permissions);
  }

  async findOne(id: number): Promise<Permission> {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
      include: { children: true },
    });
    if (!permission) {
      throw new NotFoundException('权限不存在');
    }
    return permission;
  }

  async update(id: number, dto: UpdatePermissionDto): Promise<Permission> {
    await this.findOne(id);
    return this.prisma.permission.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.code !== undefined ? { code: dto.code } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.parentId !== undefined ? { parentId: dto.parentId } : {}),
        ...(dto.path !== undefined ? { path: dto.path } : {}),
        ...(dto.icon !== undefined ? { icon: dto.icon } : {}),
        ...(dto.sort !== undefined ? { sort: dto.sort } : {}),
      },
    });
  }

  async remove(id: number): Promise<{ id: number }> {
    await this.findOne(id);
    const childCount = await this.prisma.permission.count({ where: { parentId: id } });
    if (childCount > 0) {
      throw new ConflictException('请先删除子权限');
    }
    await this.prisma.rolePermission.deleteMany({ where: { permissionId: id } });
    await this.prisma.permission.delete({ where: { id } });
    return { id };
  }

  private buildTree(permissions: Permission[]): PermissionTree[] {
    const map = new Map<number, PermissionTree>();
    const roots: PermissionTree[] = [];

    for (const perm of permissions) {
      map.set(perm.id, { ...perm, children: [] });
    }

    for (const perm of permissions) {
      const node = map.get(perm.id);
      if (!node) continue;

      if (perm.parentId && map.has(perm.parentId)) {
        const parent = map.get(perm.parentId);
        if (parent) {
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    }

    return roots;
  }
}
