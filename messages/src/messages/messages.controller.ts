import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import type { JwtPayload } from '../auth/jwt-payload';
import { CreateMessageDto } from './dto/create-message.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { MessagesService } from './messages.service';

type AuthenticatedRequest = Request & { user: JwtPayload };

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateMessageDto,
  ): Promise<MessageResponseDto> {
    return this.messages.create(request.user.sub, dto);
  }

  @Get('conversation')
  conversation(
    @Req() request: AuthenticatedRequest,
    @Query('withUserId') withUserId: string,
  ): Promise<MessageResponseDto[]> {
    return this.messages.getConversation(request.user.sub, withUserId);
  }

  @Get(':id')
  getById(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<MessageResponseDto> {
    return this.messages.getById(id, request.user.sub);
  }
}
