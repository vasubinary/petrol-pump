import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";

import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { PumpsModule } from "./modules/pumps/pumps.module";
import { TransactionsModule } from "./modules/transactions/transactions.module";
import { CustomersModule } from "./modules/customers/customers.module";
import { RewardsModule } from "./modules/rewards/rewards.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { GiftsModule } from "./modules/gifts/gifts.module";

import { DatabaseModule } from "./config/database/database.module";
import { RedisModule } from "./config/redis/redis.module";
import { EmailModule } from "./config/email/email.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI || "mongodb://localhost:27017/petrol_pump_db"
    ),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || "your-secret-key",
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    }),
    PassportModule.register({ defaultStrategy: "jwt" }),

    // Feature modules
    AuthModule,
    UsersModule,
    PumpsModule,
    TransactionsModule,
    CustomersModule,
    RewardsModule,
    NotificationsModule,
    DashboardModule,
    SettingsModule,
    GiftsModule,

    // Config modules
    DatabaseModule,
    RedisModule,
    EmailModule,
  ],
})
export class AppModule {}
