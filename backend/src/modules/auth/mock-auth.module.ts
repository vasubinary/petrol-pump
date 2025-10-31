import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MockAuthController } from './mock-auth.controller';
import { MockAuthService } from './mock-auth.service';
import { DatabaseService } from '../../services/database.service';

@Module({
  imports: [
    JwtModule.register({
      secret: 'your-secret-key',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [MockAuthController],
  providers: [MockAuthService, DatabaseService],
  exports: [MockAuthService],
})
export class MockAuthModule {}
