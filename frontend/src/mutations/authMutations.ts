import { gql } from "@apollo/client";


export const SIGN_IN = gql`
mutation login($signInInput: SignInInput!) {
   login(signInInput: $signInInput) {
     accessToken
     }
}
`

export const SIGN_UP = gql`
mutation createUser($createUserInput: CreateUserInput!) {
   createUser(createUserInput: $createUserInput) {
     id
     name
     email
   }  
}
`