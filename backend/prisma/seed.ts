import { PrismaClient, PermissionType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 创建权限
  const permissions = await Promise.all([
    // 看板
    prisma.permission.upsert({
      where: { code: 'dashboard' },
      update: {},
      create: {
        name: '数据看板',
        code: 'dashboard',
        type: PermissionType.MENU,
        path: '/dashboard',
        icon: 'DashboardOutlined',
        sort: 1,
      },
    }),
    prisma.permission.upsert({
      where: { code: 'dashboard:read' },
      update: {},
      create: { name: '查看看板', code: 'dashboard:read', type: PermissionType.API, sort: 1 },
    }),
    // 商品管理
    prisma.permission.upsert({
      where: { code: 'product' },
      update: {},
      create: {
        name: '商品管理',
        code: 'product',
        type: PermissionType.MENU,
        path: '/product',
        icon: 'ShoppingOutlined',
        sort: 2,
      },
    }),
    prisma.permission.upsert({
      where: { code: 'product:read' },
      update: {},
      create: { name: '查看商品', code: 'product:read', type: PermissionType.BUTTON, sort: 1 },
    }),
    prisma.permission.upsert({
      where: { code: 'product:create' },
      update: {},
      create: { name: '创建商品', code: 'product:create', type: PermissionType.BUTTON, sort: 2 },
    }),
    prisma.permission.upsert({
      where: { code: 'product:update' },
      update: {},
      create: { name: '编辑商品', code: 'product:update', type: PermissionType.BUTTON, sort: 3 },
    }),
    prisma.permission.upsert({
      where: { code: 'product:delete' },
      update: {},
      create: { name: '删除商品', code: 'product:delete', type: PermissionType.BUTTON, sort: 4 },
    }),
    // 订单管理
    prisma.permission.upsert({
      where: { code: 'order' },
      update: {},
      create: {
        name: '订单管理',
        code: 'order',
        type: PermissionType.MENU,
        path: '/order',
        icon: 'FileTextOutlined',
        sort: 3,
      },
    }),
    prisma.permission.upsert({
      where: { code: 'order:read' },
      update: {},
      create: { name: '查看订单', code: 'order:read', type: PermissionType.BUTTON, sort: 1 },
    }),
    prisma.permission.upsert({
      where: { code: 'order:create' },
      update: {},
      create: { name: '创建订单', code: 'order:create', type: PermissionType.BUTTON, sort: 2 },
    }),
    prisma.permission.upsert({
      where: { code: 'order:update' },
      update: {},
      create: { name: '编辑订单', code: 'order:update', type: PermissionType.BUTTON, sort: 3 },
    }),
    prisma.permission.upsert({
      where: { code: 'order:delete' },
      update: {},
      create: { name: '删除订单', code: 'order:delete', type: PermissionType.BUTTON, sort: 4 },
    }),
    // 用户管理
    prisma.permission.upsert({
      where: { code: 'user' },
      update: {},
      create: {
        name: '用户管理',
        code: 'user',
        type: PermissionType.MENU,
        path: '/user',
        icon: 'UserOutlined',
        sort: 4,
      },
    }),
    prisma.permission.upsert({
      where: { code: 'user:read' },
      update: {},
      create: { name: '查看用户', code: 'user:read', type: PermissionType.BUTTON, sort: 1 },
    }),
    prisma.permission.upsert({
      where: { code: 'user:create' },
      update: {},
      create: { name: '创建用户', code: 'user:create', type: PermissionType.BUTTON, sort: 2 },
    }),
    prisma.permission.upsert({
      where: { code: 'user:update' },
      update: {},
      create: { name: '编辑用户', code: 'user:update', type: PermissionType.BUTTON, sort: 3 },
    }),
    prisma.permission.upsert({
      where: { code: 'user:delete' },
      update: {},
      create: { name: '删除用户', code: 'user:delete', type: PermissionType.BUTTON, sort: 4 },
    }),
    // 角色管理
    prisma.permission.upsert({
      where: { code: 'role' },
      update: {},
      create: {
        name: '角色管理',
        code: 'role',
        type: PermissionType.MENU,
        path: '/role',
        icon: 'TeamOutlined',
        sort: 5,
      },
    }),
    prisma.permission.upsert({
      where: { code: 'role:read' },
      update: {},
      create: { name: '查看角色', code: 'role:read', type: PermissionType.BUTTON, sort: 1 },
    }),
    prisma.permission.upsert({
      where: { code: 'role:create' },
      update: {},
      create: { name: '创建角色', code: 'role:create', type: PermissionType.BUTTON, sort: 2 },
    }),
    prisma.permission.upsert({
      where: { code: 'role:update' },
      update: {},
      create: { name: '编辑角色', code: 'role:update', type: PermissionType.BUTTON, sort: 3 },
    }),
    prisma.permission.upsert({
      where: { code: 'role:delete' },
      update: {},
      create: { name: '删除角色', code: 'role:delete', type: PermissionType.BUTTON, sort: 4 },
    }),
    // 权限管理
    prisma.permission.upsert({
      where: { code: 'permission' },
      update: {},
      create: {
        name: '权限管理',
        code: 'permission',
        type: PermissionType.MENU,
        path: '/permission',
        icon: 'SafetyOutlined',
        sort: 6,
      },
    }),
    prisma.permission.upsert({
      where: { code: 'permission:read' },
      update: {},
      create: { name: '查看权限', code: 'permission:read', type: PermissionType.BUTTON, sort: 1 },
    }),
    prisma.permission.upsert({
      where: { code: 'permission:create' },
      update: {},
      create: { name: '创建权限', code: 'permission:create', type: PermissionType.BUTTON, sort: 2 },
    }),
    prisma.permission.upsert({
      where: { code: 'permission:update' },
      update: {},
      create: { name: '编辑权限', code: 'permission:update', type: PermissionType.BUTTON, sort: 3 },
    }),
    prisma.permission.upsert({
      where: { code: 'permission:delete' },
      update: {},
      create: { name: '删除权限', code: 'permission:delete', type: PermissionType.BUTTON, sort: 4 },
    }),
    // 文件上传
    prisma.permission.upsert({
      where: { code: 'upload:create' },
      update: {},
      create: { name: '上传文件', code: 'upload:create', type: PermissionType.API, sort: 1 },
    }),
    prisma.permission.upsert({
      where: { code: 'upload:read' },
      update: {},
      create: { name: '查看文件', code: 'upload:read', type: PermissionType.API, sort: 2 },
    }),
    prisma.permission.upsert({
      where: { code: 'upload:delete' },
      update: {},
      create: { name: '删除文件', code: 'upload:delete', type: PermissionType.API, sort: 3 },
    }),
  ]);

  // 设置权限父子关系
  const parentMap: Record<string, string[]> = {
    dashboard: ['dashboard:read'],
    product: ['product:read', 'product:create', 'product:update', 'product:delete'],
    order: ['order:read', 'order:create', 'order:update', 'order:delete'],
    user: ['user:read', 'user:create', 'user:update', 'user:delete'],
    role: ['role:read', 'role:create', 'role:update', 'role:delete'],
    permission: ['permission:read', 'permission:create', 'permission:update', 'permission:delete'],
  };

  for (const [parentCode, childCodes] of Object.entries(parentMap)) {
    const parent = permissions.find((p) => p.code === parentCode);
    if (parent) {
      for (const code of childCodes) {
        await prisma.permission.updateMany({
          where: { code },
          data: { parentId: parent.id },
        });
      }
    }
  }

  // 创建管理员角色
  const adminRole = await prisma.role.upsert({
    where: { code: 'admin' },
    update: {},
    create: {
      name: '超级管理员',
      code: 'admin',
      description: '拥有系统全部权限',
    },
  });

  // 创建普通用户角色
  const userRole = await prisma.role.upsert({
    where: { code: 'user' },
    update: {},
    create: {
      name: '普通用户',
      code: 'user',
      description: '基础查看权限',
    },
  });

  // 管理员赋予所有权限
  await prisma.rolePermission.deleteMany({ where: { roleId: adminRole.id } });
  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({
      roleId: adminRole.id,
      permissionId: p.id,
    })),
    skipDuplicates: true,
  });

  // 普通用户赋予查看权限
  const readPermissions = permissions.filter((p) => p.code.endsWith(':read'));
  await prisma.rolePermission.deleteMany({ where: { roleId: userRole.id } });
  await prisma.rolePermission.createMany({
    data: readPermissions.map((p) => ({
      roleId: userRole.id,
      permissionId: p.id,
    })),
    skipDuplicates: true,
  });

  // 创建管理员用户 (密码: admin123)
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      nickname: '系统管理员',
      roleId: adminRole.id,
    },
  });

  // 创建测试分类
  const electronics = await prisma.category.upsert({
    where: { id: 1 },
    update: {},
    create: { name: '电子产品', sort: 1 },
  });

  const clothing = await prisma.category.upsert({
    where: { id: 2 },
    update: {},
    create: { name: '服装鞋帽', sort: 2 },
  });

  await prisma.category.upsert({
    where: { id: 3 },
    update: {},
    create: { name: '手机', parentId: electronics.id, sort: 1 },
  });

  await prisma.category.upsert({
    where: { id: 4 },
    update: {},
    create: { name: '电脑', parentId: electronics.id, sort: 2 },
  });

  await prisma.category.upsert({
    where: { id: 5 },
    update: {},
    create: { name: '男装', parentId: clothing.id, sort: 1 },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
