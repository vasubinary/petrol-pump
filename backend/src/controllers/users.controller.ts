import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { DatabaseService } from '../services/database.service';

@Controller('api/users')
export class UsersController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  getUsers(@Query('role') role?: string) {
    try {
      let users = this.databaseService.getUsers();
      
      if (role) {
        users = users.filter(user => user.role === role);
      }
      
      return {
        success: true,
        data: users,
        message: 'Users retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve users',
        error: error.message
      };
    }
  }

  @Post()
  createUser(@Body() userData: any) {
    try {
      const user = this.databaseService.createUser(userData);
      return {
        success: true,
        data: user,
        message: 'User created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create user',
        error: error.message
      };
    }
  }

  @Put(':id')
  updateUser(@Param('id') id: string, @Body() updates: any) {
    try {
      const user = this.databaseService.updateUser(id, updates);
      if (user) {
        return {
          success: true,
          data: user,
          message: 'User updated successfully'
        };
      } else {
        return {
          success: false,
          message: 'User not found'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update user',
        error: error.message
      };
    }
  }

  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    try {
      const deleted = this.databaseService.deleteUser(id);
      if (deleted) {
        return {
          success: true,
          message: 'User deleted successfully'
        };
      } else {
        return {
          success: false,
          message: 'User not found'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete user',
        error: error.message
      };
    }
  }
}
