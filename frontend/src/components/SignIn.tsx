/* eslint-disable @typescript-eslint/no-unused-expressions */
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
import React, { useState } from "react"
import { useMutation } from "@apollo/client/react"
import { SIGN_IN } from "../mutations/authMutations"
import type { SignInResponse } from "../types/signInResponse"
import { useNavigate } from "react-router-dom"

/**
 * ログイン画面
 * メールアドレスとパスワードでログイン
 * パスワードを忘れた場合のリンクも含む
 */



const SignIn = () => {

   const [email, setEmail] = useState("")
   const [password, setPassword] = useState("")
   const [failSignIn, setFailSignIn] = useState(false)
   const [signIn] = useMutation<SignInResponse>(SIGN_IN)
   const navigate = useNavigate()

   const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const signInInput = { email, password }
    try {
      const result = await signIn({variables: { signInInput }})

      if(result.data) {
        localStorage.setItem("token", result.data.login.accessToken)
      }
      localStorage.getItem("token") && navigate("/")
    } catch(error: unknown) {
       if(error instanceof Error && error.message === "Unauthorized") {
        setFailSignIn(true)
        return
       }
       console.log(error instanceof Error && error.message)
       alert("予期せぬエラーが発生しました")
    }
   }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              {/* メールアドレス入力 */}
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              {/* パスワード入力 */}
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  {/* パスワード忘れた場合のリンク */}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {failSignIn && (
                    <div className="text-sm text-red-500 font-bold">メールアドレスまたはパスワードが正しくありません</div>
                )}
              </div>
              <Button type="submit" className="w-full">
                Login
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          {/* サインアップへのリンク */}
          <div className="text-center text-sm">
            Don't have an account?{" "}
            <a href="/signup" className="underline">
              Sign up
            </a>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

export default SignIn