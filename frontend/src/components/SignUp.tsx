import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type React from "react"
import { useState } from "react"
import { SIGN_IN, SIGN_UP } from "../mutations/authMutations"
import { useMutation } from "@apollo/client/react"
import { useNavigate } from "react-router-dom"
import type { SignUpResponse } from "../types/signUpResponse"
import type { SignInResponse } from "../types/signInResponse"

const SignUp = () => {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [signUp] = useMutation<SignUpResponse>(SIGN_UP)
  const [signIn] = useMutation<SignInResponse>(SIGN_IN)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMessage("") // エラーメッセージをリセット
    const signUpInput = { name, email, password }

    try {
      // ユーザー作成
      console.log("SignUp mutation を実行:", signUpInput)
      const signUpResult = await signUp({ variables: { createUserInput: signUpInput } })
      console.log("SignUp result:", signUpResult)
      
      if (signUpResult.data?.createUser) {
        // 作成成功後、自動ログイン
        const signInInput = { email, password }
        console.log("SignIn mutation を実行:", signInInput)
        const signInResult = await signIn({ variables: { signInInput } })
        console.log("SignIn result:", signInResult)
        
        if (signInResult.data) {
          localStorage.setItem("token", signInResult.data.login.accessToken)
          navigate("/")
        }
      }
    } catch (error: unknown) {
      console.error("エラー詳細:", error)
      
      // エラーメッセージを設定
      if (error instanceof Error) {
        console.error("エラーメッセージ:", error.message)
        if (error.message.includes("Unique constraint")) {
          setErrorMessage("このメールアドレスは既に登録されています")
        } else {
          setErrorMessage(`エラー: ${error.message}`)
        }
      } else {
        setErrorMessage("予期せぬエラーが発生しました")
      }
    }
  }

  return (
    <div className="flex justify-center h-screen items-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign Up for an account</CardTitle>
          <CardDescription>
            Enter your email below to sign up for an account
          </CardDescription>
          <CardAction>
            <Button variant="link">Sign In</Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your Name"
                  required
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <a
                    href="/forgot-password"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {errorMessage && (
                  <div className="text-sm text-red-600 font-bold">{errorMessage}</div>
                )}
              </div>
            </div>
            <div className="mt-3">
              <Button type="submit" className="w-full">
                Sign Up
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default SignUp