import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

/**
 * パスワード忘れた場合のメールアドレス入力画面
 * ユーザーがメールアドレスを入力すると、パスワードリセット用のメールが送信される
 */
const ForgotPassword = () => {
  // フォームの状態管理
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  /**
   * フォーム送信時の処理
   * GraphQL ミューテーションを実行してパスワードリセットメールを送信
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault() // ページのリロードを防ぐ
    setIsLoading(true)
    setMessage("")
    setError("")

    try {
      // GraphQL の mutation を実行
      const response = await fetch("http://localhost:3000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // GraphQL クエリ: requestPasswordReset ミューテーションを呼び出し
          query: `
            mutation RequestPasswordReset($input: RequestPasswordResetInput!) {
              requestPasswordReset(input: $input)
            }
          `,
          // 変数: ユーザーが入力したメールアドレス
          variables: {
            input: {
              email,
            },
          },
        }),
      })

      const result = await response.json()

      // エラーがあった場合
      if (result.errors) {
        setError(result.errors[0].message)
        return
      }

      // 成功した場合
      setMessage(result.data.requestPasswordReset)
      setEmail("") // フォームをクリア
    } catch (err) {
      setError("エラーが発生しました。もう一度お試しください。")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>パスワードを忘れた場合</CardTitle>
          <CardDescription>
            登録したメールアドレスを入力してください。
            パスワードリセット用のリンクを送信します。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              {/* メールアドレス入力フィールド */}
              <div className="grid gap-2">
                <Label htmlFor="email">メールアドレス</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              {/* 成功メッセージ */}
              {message && (
                <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
                  {message}
                </div>
              )}

              {/* エラーメッセージ */}
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                  {error}
                </div>
              )}
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          {/* 送信ボタン */}
          <Button
            type="submit"
            className="w-full"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? "送信中..." : "リセットリンクを送信"}
          </Button>

          {/* ログイン画面に戻るボタン */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => window.history.back()}
            disabled={isLoading}
          >
            ログイン画面に戻る
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

export default ForgotPassword
