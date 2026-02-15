import { Field, InputType } from '@nestjs/graphql';
import { IsString, MinLength } from 'class-validator';

/**
 * パスワードリセット実行用の入力データ型
 * メールで受け取ったトークンと新しいパスワードを送信する際に使用
 */
@InputType()
export class ResetPasswordInput {
  /**
   * メールで送られたパスワードリセット用トークン
   * このトークンでユーザーを特定し、リセット権限を確認する
   */
  @Field()
  @IsString()
  token: string;

  /**
   * 新しく設定するパスワード
   * バリデーション: 最低8文字以上
   */
  @Field()
  @IsString()
  @MinLength(8, { message: 'パスワードは8文字以上で設定してください' })
  newPassword: string;
}
