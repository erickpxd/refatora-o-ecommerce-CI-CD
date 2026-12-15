import { Controller, Get, NotFoundException, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserPayload } from '../auth/auth.service';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('me')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get current user profile' })
    @ApiResponse({
        status: 200,
        description: 'Returns current user profile',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    async getProfile(@Req() req: Request) {
        const user = req['user'] as UserPayload;
        // user.sub is string in payload, but bigint in DB (or number in SQLite tests)
        // Convert to number for SQLite compatibility, or BigInt for PostgreSQL
        const userId = user.sub;
        const userData = await this.usersService.findOne(userId);

        if (!userData) {
            throw new NotFoundException('User not found');
        }

        // Convert BigInt to string for JSON response
        const { id_user, username, email, role } = userData;
        return JSON.parse(JSON.stringify({ id_user, username, email, role }, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
        ));
    }
}
