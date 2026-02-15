# GraphQL タスク管理アプリケーション

## 📋 プロジェクト概要

このプロジェクトは、**NestJS** + **GraphQL** をバックエンドに、**React** + **TypeScript** をフロントエンドに使用したフルスタック型のタスク管理アプリケーションです。ユーザー認証、タスク管理、パスワードリセット機能を備えており、実務的な機能を実装しています。

## 🎯 主な機能

### 認証機能
- **ユーザー登録（Sign Up）**: メールアドレスとパスワードでアカウント作成
- **ログイン（Sign In）**: JWT トークンを使用したセッション管理
- **パスワードリセット**: メール送信による安全なパスワード変更
- **ログアウト**: セキュアなセッション終了

### タスク管理機能
- **タスク作成**: タイトル、説明、期日、ステータスを設定して新規タスク作成
- **タスク一覧表示**: ユーザーに紐づいたタスクを一覧表示
- **タスク編集**: 既存タスクの内容を更新
- **タスク削除**: 不要なタスクを削除
- **ステータス管理**: 「未着手」「進行中」「完了」の3段階で進捗管理

## 🏗️ 技術スタック

### バックエンド
- **NestJS**: TypeScript ベースのプログレッシブフレームワーク
- **GraphQL**: API クエリ言語（Apollo Server）
- **Prisma**: ORM（データベースアクセス層）
- **PostgreSQL**: リレーショナルデータベース
- **JWT**: トークンベース認証
- **Nodemailer**: メール送信機能

### フロントエンド
- **React 18**: UI ライブラリ
- **TypeScript**: 型安全な開発
- **Vite**: 高速なバンドラー・ビルドツール
- **Apollo Client**: GraphQL クライアント
- **Material-UI**: UI コンポーネントライブラリ
- **React Router**: クライアントサイドルーティング

### インフラ
- **Docker & Docker Compose**: コンテナ化と環境構築の簡素化

## 📁 ディレクトリ構成

```
/backend
  ├── src/
  │   ├── auth/              # 認証機能（ログイン、JWT戦略、ガード）
  │   ├── task/              # タスク管理機能
  │   ├── user/              # ユーザー管理機能
  │   ├── prisma/            # Prismaサービス
  │   ├── app.module.ts      # アプリケーションモジュール
  │   └── main.ts            # エントリーポイント
  ├── prisma/
  │   ├── schema.prisma      # データベーススキーマ定義
  │   └── migrations/        # マイグレーションファイル
  └── package.json

/frontend
  ├── src/
  │   ├── components/        # Reactコンポーネント
  │   │   ├── AddTask.tsx      # タスク作成フォーム
  │   │   ├── EditTask.tsx     # タスク編集フォーム
  │   │   ├── TableTask.tsx    # タスク一覧表示
  │   │   ├── SignIn.tsx       # ログイン画面
  │   │   ├── SignUp.tsx       # ユーザー登録画面
  │   │   └── ...
  │   ├── mutations/         # GraphQL mutation定義
  │   ├── queries/           # GraphQL query定義
  │   ├── types/             # TypeScript型定義
  │   └── App.tsx            # メインアプリケーション
  └── package.json

docker-compose.yml            # Docker環境定義
```

## 🚀 セットアップと実行

### 前提条件
- Node.js 18+
- Docker & Docker Compose
- npm または yarn

### インストール手順

1. **リポジトリのクローン**
   ```bash
   git clone <repository-url>
   cd graphql-tasks-demo-2
   ```

2. **環境変数の設定**
   - `backend/.env` ファイルを作成
   ```env
   DATABASE_URL="postgresql://udemy_user:udemy_password@postgres:5432/udemydb"
   JWT_SECRET="your-secret-key"
   JWT_EXPIRATION="3600"
   MAIL_USER="your-email@gmail.com"
   MAIL_PASSWORD="your-app-password"
   ```

3. **依存パッケージのインストール**
   ```bash
   # バックエンド
   cd backend
   npm install

   # フロントエンド
   cd ../frontend
   npm install
   ```

4. **Docker で PostgreSQL を起動**
   ```bash
   docker-compose up -d
   ```

5. **データベーマイグレーション実行**
   ```bash
   cd backend
   npx prisma migrate dev
   ```

### 開発サーバー起動

**ターミナル 1: バックエンド（ポート 3000）**
```bash
cd backend
npm run start:dev
```

**ターミナル 2: フロントエンド（ポート 5173）**
```bash
cd frontend
npm run dev
```

ブラウザで `http://localhost:5173` にアクセスしてアプリケーションを使用できます。

## 🔐 セキュリティ機能

- **JWT 認証**: トークンベースの状態管理
- **JwtAuthGuard**: GraphQL リゾルバーでの認証チェック
- **パスワードのハッシュ化**: bcrypt を使用した安全な保存
- **CORS**: クロスオリジンリクエストの制御
- **リセットトークン有効期限**: パスワードリセットのセキュリティ確保

## 📡 API スキーマ（GraphQL）

### Query
```graphql
query getTasks($userId: Int!) {
  getTasks(userId: $userId) {
    id
    name
    description
    dueDate
    status
  }
}
```

### Mutation
```graphql
mutation createTask($createTaskInput: CreateTaskInput!) {
  createTask(createTaskInput: $createTaskInput) {
    id
    name
    description
    dueDate
    status
  }
}
```

## 🔧 実装のポイント

### バックエンド
- **Resolver ベースの設計**: GraphQL リゾルバーでビジネスロジック実装
- **DTO パターン**: 入力値バリデーション
- **依存注入**: NestJS の DI コンテナを活用
- **Database マイグレーション**: Prisma Migrate で スキーマ管理

### フロントエンド
- **Apollo Client**: キャッシング機構によった効率的なデータ管理
- **React Hooks**: 関数型コンポーネントでの状態管理
- **型安全性**: TypeScript で開発時のエラーを検出

## 📊 データモデル

### User
- id: ユーザーID
- name: ユーザー名
- email: メールアドレス（ユニーク）
- password: ハッシュ化されたパスワード
- resetToken: パスワードリセットトークン
- resetTokenExpiry: トークン有効期限

### Task
- id: タスクID
- name: タスク名
- description: タスク説明
- dueDate: 期日（ISO 8601 形式）
- status: ステータス（NOT_STARTED / IN_PROGRESS / COMPLETED）
- userId: 関連ユーザー ID
- createdAt / updatedAt: タイムスタンプ

## 🎓 学習ポイント

このプロジェクトを通じで以下を習得できます：
- GraphQL による API 設計と実装
- NestJS でのバックエンド開発
- React + TypeScript でのフロントエンド開発
- 認証・認可の実装
- データベーススキーマ設計
- Docker による環境構築
- エラーハンドリング

## 📝 ライセンス

UNLICENSED
