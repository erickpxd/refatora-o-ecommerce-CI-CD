import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from 'src/decorators/public';
import { AuthService } from './auth.service';

@Public()
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('signin')
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiResponse({
    status: 200,
    description: 'User successfully authenticated',
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user1@example.com' },
        password: { type: 'string', example: 'password123' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(@Body() body: { email: string; password: string }) {
    return await this.authService.signIn(body.email, body.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post("signup")
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    type: 'object',
    required: true,
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string', example: 'user1' },
        email: { type: 'string', example: 'user1@example.com' },
        password: { type: 'string', example: 'password123' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully registered',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '1' },
            username: { type: 'string', example: 'user1' },
            email: { type: 'string', example: 'user1@example.com' },
          },
        },
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'User already exists',
  })
  async register(@Body() body: { username: string, email: string, password: string }) {
    return await this.authService.signUp(body.username, body.email, body.password)
  } 
}
