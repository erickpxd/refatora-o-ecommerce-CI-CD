import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Message } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { MessageResponseDto } from './dto/message-response.dto';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(senderId: string, dto: CreateMessageDto): Promise<MessageResponseDto> {
    const message = await this.prisma.message.create({
      data: {
        content: dto.content,
        senderId: BigInt(senderId),
        receiverId: BigInt(dto.receiverId),
      },
    });
    return this.toDto(message);
  }

  async getConversation(userId: string, otherUserId: string): Promise<MessageResponseDto[]> {
    const firstUser = BigInt(userId);
    const secondUser = BigInt(otherUserId);
    const messages = await this.prisma.message.findMany({
      where: {
        deletedAt: null,
        OR: [
          { senderId: firstUser, receiverId: secondUser },
          { senderId: secondUser, receiverId: firstUser },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
    return messages.map((message) => this.toDto(message));
  }

  async getById(id: string, userId: string): Promise<MessageResponseDto> {
    const message = await this.prisma.message.findFirst({
      where: { id: BigInt(id), deletedAt: null },
    });
    if (!message) throw new NotFoundException('Message not found');

    const currentUser = BigInt(userId);
    if (message.senderId !== currentUser && message.receiverId !== currentUser) {
      throw new ForbiddenException('You cannot access this message');
    }
    return this.toDto(message);
  }

  private toDto(message: Message): MessageResponseDto {
    return {
      id: message.id.toString(),
      content: message.content,
      senderId: message.senderId.toString(),
      receiverId: message.receiverId.toString(),
      createdAt: message.createdAt,
    };
  }
}
