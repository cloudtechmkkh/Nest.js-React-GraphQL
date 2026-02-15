/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { SignInResponse } from './dto/signInResponse';
import { SignInInput } from './dto/sign.In.input';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from './guards/auth.guard';
import { RequestPasswordResetInput } from './dto/requestPasswordReset.input';
import { ResetPasswordInput } from './dto/resetPassword.input';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => SignInResponse)
  @UseGuards(GqlAuthGuard)
  async login(
    @Args('signInInput') signInInput: SignInInput,
    @Context() context: any,
  ) {
    return await this.authService.login(context.user);
  }

  /**
   * パスワードリセット要求のミューテーション
   * ユーザーがメールアドレスを入力して、パスワードリセットを要求する
   * 認証不要（ログアウト状態でも使える）
   *
   * GraphQLの使い方:
   * mutation {
   *   requestPasswordReset(input: { email: "user@example.com" })
   * }
   */
  @Mutation(() => String, {
    description: 'パスワードリセットメールを送信',
  })
  async requestPasswordReset(
    @Args('input') input: RequestPasswordResetInput,
  ): Promise<string> {
    return await this.authService.requestPasswordReset(input.email);
  }

  /**
   * パスワードリセット実行のミューテーション
   * メールで受け取ったトークンと新しいパスワードで、パスワードを変更する
   * 認証不要（ログアウト状態でも使える）
   *
   * GraphQLの使い方:
   * mutation {
   *   resetPassword(input: {
   *     token: "受け取ったトークン",
   *     newPassword: "新しいパスワード"
   *   })
   * }
   */
  @Mutation(() => String, {
    description: 'パスワードをリセット',
  })
  async resetPassword(
    @Args('input') input: ResetPasswordInput,
  ): Promise<string> {
    return await this.authService.resetPassword(input.token, input.newPassword);
  }
}
