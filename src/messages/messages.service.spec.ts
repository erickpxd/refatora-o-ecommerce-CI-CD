import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { MessagesService } from './messages.service';

describe('MessagesService', () => {
  const prisma = {
    message: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
  };
  const service = new MessagesService(prisma as never);

  beforeEach(() => jest.clearAllMocks());

  it('uses the authenticated user as sender', async () => {
    const created = {
      id: 1n,
      content: 'Olá',
      senderId: 10n,
      receiverId: 20n,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };
    prisma.message.create.mockResolvedValue(created);

    const result = await service.create('10', { content: 'Olá', receiverId: '20' });

    expect(prisma.message.create).toHaveBeenCalledWith({
      data: { content: 'Olá', senderId: 10n, receiverId: 20n },
    });
    expect(result.senderId).toBe('10');
  });

  it('rejects access by someone outside the conversation', async () => {
    prisma.message.findFirst.mockResolvedValue({
      id: 1n,
      content: 'Olá',
      senderId: 10n,
      receiverId: 20n,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });
    await expect(service.getById('1', '30')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('returns not found for a missing message', async () => {
    prisma.message.findFirst.mockResolvedValue(null);
    await expect(service.getById('999', '10')).rejects.toBeInstanceOf(NotFoundException);
  });
});
