import { jwtDecode } from "jwt-decode";
import Header from "./Header";
import TableTask from "./TableTask";
import type { Payload } from "../types/payload";
import { useQuery } from "@apollo/client/react";
import { GET_TASKS } from "../queries/taskQueries";
import Loading from "./Loading";
import type { Task } from "../types/task";
import AddTask from "./AddTask";

export function Main() {

   const token = localStorage.getItem('token')
   const decodedToken = jwtDecode<Payload>(token!)
   const userId = decodedToken.sub;

   const { loading, error, data } = useQuery<{ getTasks: Task[] }>(GET_TASKS, {
    variables: { userId }
   })

  return (
    <>
    <Header/>
    { loading && <Loading /> }
    { error && <p className="text-red-500">エラーが発生しました</p>}
    { !loading && !error && (
      <>
        <AddTask userId={userId}/>
        <TableTask tasks={data?.getTasks} userId={userId}/>
      </>
    )}
    </>
  )
}
