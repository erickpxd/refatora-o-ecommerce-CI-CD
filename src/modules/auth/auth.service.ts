import { ConflictException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { Role } from '@prisma/client';
import { UsersService } from '../users/users.service';

export interface UserPayload {
  sub: string;
  email: string;
  username: string;
  role: Role;
}

export interface LoggedUser {
  id: string;
  email: string;
  username: string;
  role: Role;
  access_token: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UsersService,
  ) {}

  /**
   * Registra um novo usuário com senha criptografada.
   * @returns Token de autenticação gerado automaticamente após o registro.
   */

  async signIn(email: string, password: string): Promise<LoggedUser> {
    const existingUser = await this.userService.findUserByEmail(email);
    if (!existingUser) {
      throw new ConflictException('User not exists');
    }

    const verifyPassword = await argon2.verify(existingUser.password, password);

    if (!verifyPassword) {
      throw new ConflictException('Wrong password');
    }

    const payload: UserPayload = {
      sub: existingUser.id_user.toString(),
      email: existingUser.email,
      username: existingUser.username,
      role: existingUser.role,
    };

    const access_token = this.jwtService.sign(payload);

    return {
      id: existingUser.id_user.toString(),
      email: existingUser.email,
      username: existingUser.username,
      role: existingUser.role,
      access_token,
    };
  }

  async signUp(
    username: string,
    email: string,
    password: string,
  ): Promise<LoggedUser> {
    const existingUser = await this.userService.findUserByEmail(email);
    if (!username) {
      throw new ConflictException('Username is required');
    }    
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    // Criptografa a senha
    const hashedPassword = await argon2.hash(password);

    // Cria o novo usuário
    const newUser = await this.userService.create({
      username,
      email,
      password: hashedPassword,
      role: Role.user,
    });

    // Gera o payload do token
    const payload: UserPayload = {
      sub: newUser.id_user.toString(),
      email: newUser.email,
      username: newUser.username,
      role: newUser.role,
    };

    // Cria o token JWT
    const access_token = this.jwtService.sign(payload);

    return {
      id: newUser.id_user.toString(),
      email: newUser.email,
      username: newUser.username,
      role: newUser.role,
      access_token,
    };
  }
}
