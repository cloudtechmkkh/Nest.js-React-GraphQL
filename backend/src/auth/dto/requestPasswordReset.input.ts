import { Field, InputType } from '@nestjs/graphql';
import { IsEmail } from 'class-validator';

/**
 * パスワードリセット要求用の入力データ型
 * ユーザーがメールアドレスを入力してリセットを要求する際に使用
 */
@InputType()
export class RequestPasswordResetInput {
  /**
   * パスワードをリセットしたいユーザーのメールアドレス
   * バリデーション: メールアドレス形式であることをチェック
   */
  @Field()
  @IsEmail({}, { message: '有効なメールアドレスを入力してください' })
  email: string;
}
