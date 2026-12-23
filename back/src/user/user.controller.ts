import { Body, Controller, Post, Get, Query } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBody,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserInput, GetUserInput } from './user.graphmodel';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user with Clerk' })
  @ApiBody({ type: CreateUserInput })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  @ApiResponse({ status: 401, description: 'Jeton manquant ou invalide' })
  async createUser(@Body() createUserInput: CreateUserInput) {
    return this.userService.createUser(createUserInput);
  }

  @Get()
  @ApiOperation({ summary: 'Get user by clerkId' })
  @ApiQuery({ name: 'clerkId', required: true })
  @ApiResponse({ status: 200, description: 'User found' })
  @ApiResponse({ status: 401, description: 'Jeton manquant ou invalide' })
  async getUser(@Query('clerkId') clerkId?: string) {
    const getUserInput: GetUserInput = { clerkId };
    return this.userService.getUser(getUserInput);
  }
}
