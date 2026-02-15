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
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

/**
 * パスワードリセット画面
 * メールで送られたリンクからアクセスし、新しいパスワードを設定する
 * URLパラメータからトークンを取得して使用する
 */
const ResetPassword = () => {
  // URLのクエリパラメータからトークンを取得
  const [token, setToken] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  /**
   * コンポーネントがマウントされた時に実行
   * URLからトークンを取得する
   */
  useEffect(() => {
    // URLSearchParams: URLのクエリパラメータを扱うためのAPI
    // 例: http://localhost:5173/reset-password?token=abc123
    // → params.get('token') で 'abc123' が取得できる
    const params = new URLSearchParams(window.location.search)
    const tokenFromUrl = params.get("token")

    if (tokenFromUrl) {
      setToken(tokenFromUrl)
    } else {
      setError("トークンが見つかりません。リンクが正しいか確認してください。")
    }
  }, []) // [] は初回レンダリング時のみ実行を意味する

  /**
   * フォーム送信時の処理
   * 新しいパスワードでリセットを実行
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage("")
    setError("")

    // パスワードが一致しているか確認
    if (newPassword !== confirmPassword) {
      setError("パスワードが一致しません")
      setIsLoading(false)
      return
    }

    // パスワードの長さをチェック
    if (newPassword.length < 8) {
      setError("パスワードは8文字以上で設定してください")
      setIsLoading(false)
      return
    }

    try {
      // GraphQL の mutation を実行
      const response = await fetch("http://localhost:3000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // GraphQL クエリ: resetPassword ミューテーションを呼び出し
          query: `
            mutation ResetPassword($input: ResetPasswordInput!) {
              resetPassword(input: $input)
            }
          `,
          // 変数: トークンと新しいパスワード
          variables: {
            input: {
              token,
              newPassword,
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
      setMessage(result.data.resetPassword)
      
      // 3秒後にログイン画面に遷移
      setTimeout(() => {
        navigate("/signin") // ログイン画面のパスに合わせて変更してください
      }, 3000)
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
          <CardTitle>新しいパスワードを設定</CardTitle>
          <CardDescription>
            8文字以上の安全なパスワードを設定してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              {/* 新しいパスワード入力フィールド */}
              <div className="grid gap-2">
                <Label htmlFor="newPassword">新しいパスワード</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="8文字以上"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  disabled={isLoading || !token}
                  minLength={8}
                />
              </div>

              {/* パスワード確認入力フィールド */}
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">
                  パスワード（確認用）
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="もう一度入力"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={isLoading || !token}
                  minLength={8}
                />
              </div>

              {/* 成功メッセージ */}
              {message && (
                <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
                  {message}
                  <br />
                  <span className="text-xs">
                    3秒後にログイン画面に移動します...
                  </span>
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
            disabled={isLoading || !token || message !== ""}
          >
            {isLoading ? "設定中..." : "パスワードを設定"}
          </Button>

          {/* キャンセルボタン */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate("/signin")}
            disabled={isLoading}
          >
            キャンセル
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

export default ResetPassword
