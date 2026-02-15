import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthResolver } from './auth.resolver';
import { UserModule } from 'src/user/user.module';
import { LocalStrategy } from './strategies/passport-local';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt-strategy';
import { MailService } from './services/mail.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  providers: [
    AuthService,
    AuthResolver,
    LocalStrategy,
    JwtStrategy,
    MailService, // メール送信サービスを追加
  ],
  imports: [
    UserModule,
    PassportModule,
    PrismaModule, // Prismaサービスを使えるようにする
    JwtModule.register({
      secret: process.env.JWT_SECRET!,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  exports: [AuthService],
})
export class AuthModule {}
