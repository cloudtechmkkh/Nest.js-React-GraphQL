import { gql } from "@apollo/client";

export const CREATE_TASK = gql`
mutation createTask($createTaskInput: CreateTaskInput!) {
   createTask(createTaskInput: $createTaskInput) {
   id
   name
   description
   dueDate
   status
   }
}
`

export const UPDATE_TASK = gql`
mutation updateTask($updateTaskInput: UpdateTaskInput!) {
   updateTask(updateTaskInput: $updateTaskInput) {
   id
   name
   description
   dueDate
   status
   }
}
`

export const DELETE_TASK = gql`
mutation deleteTask($id: Int!) {
  deleteTask(id: $id) {
    id
  }
}
`