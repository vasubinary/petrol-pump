import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { EmailService } from '../../config/email/email.service';
import { jsonDb } from '../../utils/json-database';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    console.log('AuthService validateUser called with:', { email, password: password ? '***' : 'undefined' });
    
    // Use JSON database
    const user = await jsonDb.findUserByEmail(email);
    
    console.log('User found in JSON DB:', user ? 'Yes' : 'No');
    if (user) {
      console.log('User status:', user.status);
    }
    
    if (user && await bcrypt.compare(password, user.password)) {
      console.log('Password validation successful');
      const { password: _, ...result } = user;
      return result;
    }
    
    console.log('Password validation failed');
    return null;
  }

  async login(loginDto: LoginDto) {
    console.log('AuthService login called with:', loginDto);
    
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Account is not active');
    }

    // Update last login
    await jsonDb.updateUser(user.id, { lastLogin: new Date().toISOString() });

    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
      },
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(createUserDto: CreateUserDto, creatorRole: string, creatorId: string) {
    // Check if user already exists
    const existingUser = await jsonDb.findUserByEmail(createUserDto.email);
    if (existingUser) {
      throw new ConflictException('User already exists with this email');
    }

    // Validate hierarchical permissions
    if (!this.canCreateUser(creatorRole, createUserDto.role)) {
      throw new UnauthorizedException('You do not have permission to create users with this role');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    // Create user with creator information
    const userData = {
      ...createUserDto,
      password: hashedPassword,
      createdBy: creatorId,
      status: 'ACTIVE',
      totalPoints: 0,
    };

    const savedUser = await jsonDb.createUser(userData);

    // Send welcome email
    await this.emailService.sendWelcomeEmail(savedUser.email, savedUser.firstName, savedUser.role);

    const { password, ...result } = savedUser;
    return result;
  }

  private canCreateUser(creatorRole: string, targetRole: string): boolean {
    const hierarchy = {
      'Admin': ['Supervisor', 'Employee', 'Customer'],
      'Supervisor': ['Employee', 'Customer'],
      'Employee': [],
      'Customer': []
    };

    return hierarchy[creatorRole]?.includes(targetRole) || false;
  }

  async getProfile(userId: string) {
    const user = await jsonDb.findUserById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { password, ...result } = user;
    return result;
  }

  async updateProfile(userId: string, updateData: any) {
    const user = await jsonDb.updateUser(userId, updateData);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { password, ...result } = user;
    return result;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await jsonDb.findUserById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 12);
    await jsonDb.updateUser(userId, { password: hashedNewPassword });

    return { message: 'Password changed successfully' };
  }
}
