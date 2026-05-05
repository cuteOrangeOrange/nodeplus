import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: '用户名', example: 'admin' })
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(50)
  username: string = '';

  @ApiProperty({ description: '密码', example: '123456' })
  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码至少6位' })
  password: string = '';
}

export class RegisterDto {
  @ApiProperty({ description: '用户名', example: 'newuser' })
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MinLength(3, { message: '用户名至少3位' })
  @MaxLength(50)
  username: string = '';

  @ApiProperty({ description: '邮箱', example: 'user@example.com' })
  @IsString()
  @IsNotEmpty({ message: '邮箱不能为空' })
  @MaxLength(100)
  email: string = '';

  @ApiProperty({ description: '密码', example: '123456' })
  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码至少6位' })
  password: string = '';
}

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT Token' })
  accessToken: string = '';

  @ApiProperty({ description: '用户信息' })
  userInfo: {
    id: number;
    username: string;
    email: string;
    nickname: string | null;
    avatar: string | null;
    roleId: number;
    roleName: string;
    permissions: string[];
  } = {
    id: 0,
    username: '',
    email: '',
    nickname: null,
    avatar: null,
    roleId: 0,
    roleName: '',
    permissions: [],
  };
}
