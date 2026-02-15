import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

/**
 * メール送信を担当するサービス
 * Nodemailer を使用してメールを送信します
 */
@Injectable()
export class MailService {
  // メール送信のためのトランスポーター（配送業者のようなもの）
  private transporter: nodemailer.Transporter;

  constructor() {
    /**
     * Nodemailer の設定
     * 開発環境では Gmail の SMTP サーバーを使用
     *
     * 注意: Gmailを使う場合は以下の設定が必要：
     * 1. Googleアカウントの「2段階認証」を有効化
     * 2. 「アプリパスワード」を生成
     * 3. 生成したアプリパスワードを環境変数に設定
     */
    this.transporter = nodemailer.createTransport({
      // Gmail の SMTP サーバー設定
      service: 'gmail',
      auth: {
        // 送信元メールアドレス（環境変数から取得）
        user: process.env.EMAIL_USER,
        // Googleアプリパスワード（環境変数から取得）
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  /**
   * パスワードリセット用のメールを送信
   * @param to - 送信先メールアドレス
   * @param token - パスワードリセット用のトークン
   */
  async sendPasswordResetEmail(to: string, token: string): Promise<void> {
    // フロントエンドのパスワードリセット画面のURL
    // トークンをクエリパラメータとして含める
    const resetUrl = `http://localhost:5173/reset-password?token=${token}`;

    try {
      // メールを送信
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER, // 送信元
        to, // 送信先
        subject: 'パスワードリセットのご案内', // 件名
        // HTML形式のメール本文
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>パスワードリセットのリクエスト</h2>
            <p>パスワードリセットのリクエストを受け付けました。</p>
            <p>以下のボタンをクリックして、新しいパスワードを設定してください。</p>
            <p style="margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #4CAF50; 
                        color: white; 
                        padding: 12px 24px; 
                        text-decoration: none; 
                        border-radius: 4px;
                        display: inline-block;">
                パスワードをリセット
              </a>
            </p>
            <p style="color: #666; font-size: 14px;">
              このリンクは1時間有効です。
            </p>
            <p style="color: #666; font-size: 14px;">
              もしパスワードリセットをリクエストしていない場合は、このメールを無視してください。
            </p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 12px;">
              このメールは自動送信されています。返信しないでください。
            </p>
          </div>
        `,
        // テキスト形式のメール本文（HTMLが表示できない場合の代替）
        text: `
パスワードリセットのリクエストを受け付けました。

以下のリンクをクリックして、新しいパスワードを設定してください：
${resetUrl}

このリンクは1時間有効です。

もしパスワードリセットをリクエストしていない場合は、このメールを無視してください。
        `,
      });

      console.log(`パスワードリセットメールを送信しました: ${to}`);
    } catch (error) {
      console.error('メール送信エラー:', error);
      throw new Error('メールの送信に失敗しました');
    }
  }
}
