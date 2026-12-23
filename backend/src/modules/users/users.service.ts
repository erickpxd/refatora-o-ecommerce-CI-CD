import { Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';


@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  findAll(): Promise<User[]> {
    return this.prisma.user.findMany();
  }

  findOne(id_user: bigint | number | string): Promise<User | null> {
    // Converte para o tipo esperado pelo Prisma
    // SQLite aceita number, PostgreSQL aceita BigInt
    // Tenta usar number sempre que possível para compatibilidade
    let id: bigint | number;
    if (typeof id_user === 'bigint') {
      // Converte BigInt para number (funciona para valores que cabem em number)
      id = Number(id_user);
    } else if (typeof id_user === 'string') {
      // Tenta converter string para number primeiro
      const num = Number(id_user);
      id = isNaN(num) ? BigInt(id_user) : num;
    } else {
      id = id_user;
    }
    return this.prisma.user.findUnique({ where: { id_user: id as any } });
  }

  findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { email } });
  }

  update(id_user: bigint | number | string, data: Prisma.UserUpdateInput): Promise<User> {
    // Converte para o tipo esperado pelo Prisma
    let id: bigint | number;
    if (typeof id_user === 'bigint') {
      id = Number(id_user);
    } else if (typeof id_user === 'string') {
      const num = Number(id_user);
      id = isNaN(num) ? BigInt(id_user) : num;
    } else {
      id = id_user;
    }
    return this.prisma.user.update({
      where: { id_user: id as any },
      data,
    });
  }

  remove(id_user: bigint | number | string): Promise<User> {
    // Converte para o tipo esperado pelo Prisma
    let id: bigint | number;
    if (typeof id_user === 'bigint') {
      id = Number(id_user);
    } else if (typeof id_user === 'string') {
      const num = Number(id_user);
      id = isNaN(num) ? BigInt(id_user) : num;
    } else {
      id = id_user;
    }
    return this.prisma.user.delete({ where: { id_user: id as any } });
  }
}
