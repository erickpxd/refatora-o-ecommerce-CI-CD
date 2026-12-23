import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, Role, SellerRequestStatus } from '@prisma/client';
import { CreateSellerRequestDto, ReviewSellerRequestDto, SellerRequestResponseDto } from './dto/seller-request.dto';

@Injectable()
export class SellerRequestService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Cria uma nova solicitação de vendedor
   */
  async createRequest(userId: bigint, createDto: CreateSellerRequestDto): Promise<SellerRequestResponseDto> {
    // Verifica se o usuário existe
    const user = await this.prisma.user.findUnique({
      where: { id_user: userId }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verifica se o usuário já é vendedor ou admin
    if (user.role === Role.seller) {
      throw new ConflictException('You are already a seller');
    }

    if (user.role === Role.admin) {
      throw new ConflictException('Admins cannot request seller permissions');
    }

    // Verifica se já existe uma solicitação pendente
    const existingRequest = await this.prisma.sellerRequest.findUnique({
      where: { user_id: userId }
    });

    if (existingRequest) {
      if (existingRequest.status === SellerRequestStatus.PENDING) {
        throw new ConflictException('You already have a pending request');
      }
      
      if (existingRequest.status === SellerRequestStatus.APPROVED) {
        throw new ConflictException('Your request was already approved');
      }

      // Se foi rejeitada, permite criar uma nova
      if (existingRequest.status === SellerRequestStatus.REJECTED) {
        const updatedRequest = await this.prisma.sellerRequest.update({
          where: { id: existingRequest.id },
          data: {
            status: SellerRequestStatus.PENDING,
            reason: createDto.reason,
            admin_notes: null,
            reviewed_at: null,
            reviewed_by: null,
          },
          include: {
            user: {
              select: {
                username: true,
                email: true,
              }
            }
          }
        });

        return this.mapToResponseDto(updatedRequest);
      }
    }

    // Cria nova solicitação
    const request = await this.prisma.sellerRequest.create({
      data: {
        user_id: userId,
        reason: createDto.reason,
      },
      include: {
        user: {
          select: {
            username: true,
            email: true,
          }
        }
      }
    });

    return this.mapToResponseDto(request);
  }

  /**
   * Lista todas as solicitações (admin apenas)
   */
  async getAllRequests(status?: SellerRequestStatus): Promise<SellerRequestResponseDto[]> {
    const where = status ? { status } : {};

    const requests = await this.prisma.sellerRequest.findMany({
      where,
      include: {
        user: {
          select: {
            username: true,
            email: true,
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return requests.map(req => this.mapToResponseDto(req));
  }

  /**
   * Obtém uma solicitação específica
   */
  async getRequestById(requestId: bigint): Promise<SellerRequestResponseDto> {
    const request = await this.prisma.sellerRequest.findUnique({
      where: { id: requestId },
      include: {
        user: {
          select: {
            username: true,
            email: true,
          }
        }
      }
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    return this.mapToResponseDto(request);
  }

  /**
   * Obtém a solicitação do próprio usuário
   */
  async getMyRequest(userId: bigint): Promise<SellerRequestResponseDto | null> {
    const request = await this.prisma.sellerRequest.findUnique({
      where: { user_id: userId },
      include: {
        user: {
          select: {
            username: true,
            email: true,
          }
        }
      }
    });

    if (!request) {
      return null;
    }

    return this.mapToResponseDto(request);
  }

  /**
   * Admin revisa uma solicitação (aprova ou rejeita)
   */
  async reviewRequest(
    requestId: bigint, 
    adminId: bigint, 
    reviewDto: ReviewSellerRequestDto
  ): Promise<SellerRequestResponseDto> {
    // Verifica se o admin existe
    const admin = await this.prisma.user.findUnique({
      where: { id_user: adminId }
    });

    if (!admin || admin.role !== Role.admin) {
      throw new ForbiddenException('Only admins can review requests');
    }

    // Verifica se a solicitação existe
    const request = await this.prisma.sellerRequest.findUnique({
      where: { id: requestId },
      include: {
        user: true
      }
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.status !== SellerRequestStatus.PENDING) {
      throw new ConflictException('This request has already been reviewed');
    }

    // Atualiza a solicitação
    const updatedRequest = await this.prisma.sellerRequest.update({
      where: { id: requestId },
      data: {
        status: reviewDto.status,
        admin_notes: reviewDto.admin_notes,
        reviewed_at: new Date(),
        reviewed_by: adminId,
      },
      include: {
        user: {
          select: {
            username: true,
            email: true,
          }
        }
      }
    });

    // Se aprovado, atualiza o role do usuário para seller
    if (reviewDto.status === SellerRequestStatus.APPROVED) {
      await this.prisma.user.update({
        where: { id_user: request.user_id },
        data: {
          role: Role.seller
        }
      });
    }

    return this.mapToResponseDto(updatedRequest);
  }

  /**
   * Cancela uma solicitação pendente (pelo próprio usuário)
   */
  async cancelRequest(userId: bigint): Promise<void> {
    const request = await this.prisma.sellerRequest.findUnique({
      where: { user_id: userId }
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.status !== SellerRequestStatus.PENDING) {
      throw new ConflictException('Only pending requests can be cancelled');
    }

    await this.prisma.sellerRequest.delete({
      where: { id: request.id }
    });
  }

  /**
   * Mapeia o modelo Prisma para o DTO de resposta
   */
  private mapToResponseDto(request: any): SellerRequestResponseDto {
    return {
      id: request.id.toString(),
      user_id: request.user_id.toString(),
      status: request.status,
      reason: request.reason,
      admin_notes: request.admin_notes,
      created_at: request.created_at,
      updated_at: request.updated_at,
      reviewed_at: request.reviewed_at,
      reviewed_by: request.reviewed_by?.toString(),
      user: request.user ? {
        username: request.user.username,
        email: request.user.email,
      } : undefined,
    };
  }
}