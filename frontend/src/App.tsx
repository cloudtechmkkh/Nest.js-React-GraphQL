import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SignUp from './components/SignUp'
import SignIn from './components/SignIn'
import ForgotPassword from './components/ForgotPassword'
import ResetPassword from './components/ResetPassword'
import NotFound from './components/NotFound'
import { GuestRoute, PrivateRoute } from './AuthRouter'
import { ApolloProvider } from "@apollo/client/react";
import client from './ApolloClient'
import { Main } from './components/Main'
/**
 * アプリケーションのメインコンポーネント
 * ルーティングを設定して、各画面にアクセスできるようにする
 */
function App() {
  return (
    <>
      <ApolloProvider client={client}>
      <BrowserRouter>
        <Routes>
          {/* ログイン画面 */}
          <Route path="/signin" element={<GuestRoute children={<SignIn />}  />} />
          
          {/* サインアップ画面 */}
          <Route path="/signup" element={<GuestRoute children={<SignUp />}  />} />
          
          {/* パスワード忘れた場合の画面 */}
          <Route path="/forgot-password" element={<GuestRoute children={<ForgotPassword />}  />} />
          
          {/* パスワードリセット画面（メールのリンクからアクセス） */}
          <Route path="/reset-password" element={<GuestRoute children={<ResetPassword />}  />} />
          
          <Route path="/" element={<PrivateRoute children={<Main />} />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </ApolloProvider>
    </>
  )
}

export default App
