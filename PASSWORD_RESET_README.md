# パスワードリセット機能の使い方

このアプリケーションにパスワードリセット機能を実装しました。以下の手順で設定・使用できます。

## 📋 機能概要

1. **パスワード忘れた場合の要求** - ユーザーがメールアドレスを入力してリセットを要求
2. **メールでリンク送信** - パスワードリセット用のトークン付きリンクをメールで送信
3. **新しいパスワード設定** - メールのリンクから新しいパスワードを設定

## 🔧 設定方法

### 1. バックエンドの設定

#### Gmailアプリパスワードの取得

1. **Googleアカウントで2段階認証を有効化**
   - https://myaccount.google.com/security にアクセス
   - 「2段階認証プロセス」を有効にする

2. **アプリパスワードを生成**
   - https://myaccount.google.com/apppasswords にアクセス
   - 「アプリを選択」→「その他（カスタム名）」→ 任意の名前を入力
   - 「生成」をクリック
   - 表示された16文字のパスワードをコピー

#### 環境変数の設定

`backend/.env` ファイルに以下を追加：

```bash
# メール送信設定
EMAIL_USER=あなたのGmailアドレス@gmail.com
EMAIL_PASSWORD=生成した16文字のアプリパスワード

# フロントエンドURL
FRONTEND_URL=http://localhost:5173
```

⚠️ **注意**: このファイルは `.gitignore` に追加して、Gitにコミットしないでください！

### 2. データベースのマイグレーション

すでに実行済みですが、もし必要な場合：

```bash
cd backend
npx prisma migrate dev
```

### 3. バックエンドの起動

```bash
cd backend
npm run start:dev
```

### 4. フロントエンドの起動

```bash
cd frontend
npm run dev
```

## 🎯 使い方

### ユーザー視点での流れ

1. **ログイン画面でパスワードを忘れた場合**
   - http://localhost:5173/signin にアクセス
   - "Forgot your password?" リンクをクリック

2. **メールアドレスを入力**
   - 登録したメールアドレスを入力
   - "リセットリンクを送信" ボタンをクリック

3. **メールを確認**
   - 受信トレイを確認（数分かかる場合があります）
   - 「パスワードをリセット」ボタンをクリック、またはリンクをコピー

4. **新しいパスワードを設定**
   - リセット画面が開く
   - 新しいパスワード（8文字以上）を入力
   - 確認用にもう一度入力
   - "パスワードを設定" ボタンをクリック

5. **ログイン画面に戻る**
   - 成功メッセージが表示され、3秒後に自動でログイン画面に遷移
   - 新しいパスワードでログイン

## 📡 GraphQL API

### パスワードリセット要求

```graphql
mutation RequestPasswordReset {
  requestPasswordReset(input: { email: "user@example.com" })
}
```

### パスワードリセット実行

```graphql
mutation ResetPassword {
  resetPassword(input: { 
    token: "メールで受け取ったトークン", 
    newPassword: "新しいパスワード" 
  })
}
```

## 🔒 セキュリティポイント

### トークンの生成
- `crypto.randomBytes(32)` で暗号学的に安全なトークンを生成
- 256ビット（32バイト）のランダムなデータ

### トークンの有効期限
- トークンは1時間で期限切れ
- 使用済みのトークンは削除され、再利用できません

### パスワードのハッシュ化
- bcryptで新しいパスワードをハッシュ化
- ソルトラウンド: 10

### ユーザー存在の秘匿
- 存在しないメールアドレスでも「メールを送信しました」と返す
- アカウント列挙攻撃を防ぐため

## 📁 追加されたファイル

### バックエンド
- `backend/src/auth/services/mail.service.ts` - メール送信サービス
- `backend/src/auth/dto/requestPasswordReset.input.ts` - リセット要求DTO
- `backend/src/auth/dto/resetPassword.input.ts` - リセット実行DTO
- `backend/prisma/migrations/xxx_add_password_reset_fields/` - マイグレーション
- `backend/.env.example` - 環境変数の例

### フロントエンド
- `frontend/src/components/ForgotPassword.tsx` - パスワード忘れた画面
- `frontend/src/components/ResetPassword.tsx` - パスワードリセット画面
- `frontend/src/components/SignIn.tsx` - ログイン画面（更新）

## 🐛 トラブルシューティング

### メールが送信されない

1. **環境変数を確認**
   - `EMAIL_USER` と `EMAIL_PASSWORD` が正しく設定されているか
   - アプリパスワード（通常のパスワードではない）を使用しているか

2. **Gmailの設定を確認**
   - 2段階認証が有効になっているか
   - アプリパスワードが正しく生成されているか

3. **コンソールを確認**
   - バックエンドのターミナルでエラーメッセージを確認

### トークンが無効と表示される

1. **有効期限を確認**
   - トークンは1時間で期限切れ
   - 新しくリセット要求を送信してください

2. **リンクを確認**
   - メールのリンクが正しくコピーされているか

## 🎓 学習ポイント

### バックエンド
- **Nodemailer**: Node.jsでメール送信
- **crypto**: セキュアなトークン生成
- **bcrypt**: パスワードのハッシュ化
- **Prisma**: データベース操作（トークンの保存・検証）
- **GraphQL**: ミューテーションの実装

### フロントエンド
- **React Hooks**: useState, useEffect
- **URLSearchParams**: URLパラメータの取得
- **GraphQL Mutation**: fetch APIでのミューテーション実行
- **React Router**: ページ遷移

## 🚀 本番環境への移行

開発環境ではGmailを使用していますが、本番環境では以下のサービスへの移行を推奨：

1. **Resend** (月100通まで無料)
2. **Brevo** (月300通まで無料)
3. **SendGrid** (月100通まで無料)

移行時は `mail.service.ts` のトランスポーター設定を変更するだけです。

## 📧 質問・フィードバック

実装について質問があれば、お気軽にお聞きください！
