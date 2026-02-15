/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '@prisma/client';
import { UserService } from 'src/user/user.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { SignInResponse } from './dto/signInResponse';
import { JwtPayload } from './types/jwtPayload.type';
import { MailService } from './services/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private jwtService: JwtService,
    // メール送信サービスを注入
    private readonly mailService: MailService,
    // データベース操作用にPrismaサービスを注入
    private readonly prisma: PrismaService,
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.userService.getUserbyEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      return user;
    }
    return null;
  }

  async login(user: User): Promise<SignInResponse> {
    const payload: JwtPayload = { email: user.email, sub: user.id };
    return {
      accessToken: this.jwtService.sign(payload),
      user,
    };
  }

  /**
   * パスワードリセット要求を処理
   * 1. ユーザーをメールアドレスで検索
   * 2. ランダムなトークンを生成
   * 3. トークンと有効期限をDBに保存
   * 4. パスワードリセット用のメールを送信
   *
   * @param email - パスワードをリセットしたいユーザーのメールアドレス
   * @returns 処理成功のメッセージ
   */
  async requestPasswordReset(email: string): Promise<string> {
    // メールアドレスからユーザーを検索
    const user = await this.userService.getUserbyEmail(email);

    // ユーザーが見つからない場合
    // セキュリティのため「メールを送信しました」と返す（ユーザーの存在を教えない）
    if (!user) {
      return 'パスワードリセットのメールを送信しました（ユーザーが存在する場合）';
    }

    // 安全でランダムなトークンを生成
    // crypto.randomBytes: 暗号学的に安全な乱数を生成
    // 32バイト = 256ビットのランダムなデータ
    // toString('hex'): 16進数の文字列に変換（64文字）
    const resetToken = crypto.randomBytes(32).toString('hex');

    // トークンの有効期限を設定（現在時刻 + 1時間）
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 3600000ミリ秒 = 1時間

    // データベースにトークンと有効期限を保存
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // パスワードリセット用のメールを送信
    await this.mailService.sendPasswordResetEmail(email, resetToken);

    return 'パスワードリセットのメールを送信しました';
  }

  /**
   * パスワードをリセット（実際に変更する）
   * 1. トークンの有効性を確認
   * 2. 有効期限をチェック
   * 3. 新しいパスワードをハッシュ化
   * 4. DBのパスワードを更新し、トークンを削除
   *
   * @param token - メールで送られたリセットトークン
   * @param newPassword - 新しく設定するパスワード
   * @returns 処理成功のメッセージ
   */
  async resetPassword(token: string, newPassword: string): Promise<string> {
    // トークンでユーザーを検索
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        // トークンの有効期限が現在時刻より後（まだ有効）
        resetTokenExpiry: {
          gt: new Date(), // gt = greater than（より大きい）
        },
      },
    });

    // ユーザーが見つからない、またはトークンが期限切れの場合
    if (!user) {
      throw new UnauthorizedException(
        'トークンが無効か期限切れです。もう一度パスワードリセットを要求してください。',
      );
    }

    // 新しいパスワードをハッシュ化
    // bcrypt.hash: パスワードを安全に暗号化
    // 10: ソルトラウンド（暗号化の強度、数値が大きいほど安全だが処理が遅くなる）
    // @types/bcryptの型定義が不完全なため、型アサーションを使用
    const hashedPassword = (await bcrypt.hash(newPassword, 10)) as string;

    // データベースを更新
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword, // 新しいパスワードに更新
        resetToken: null, // トークンを削除（再利用を防ぐ）
        resetTokenExpiry: null, // 有効期限も削除
      },
    });

    return 'パスワードが正常に更新されました';
  }
}
