import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation } from "@apollo/client/react";
import { DELETE_TASK } from "../mutations/taskMutations";
import type { Task } from "../types/task";
import { useNavigate } from "react-router-dom";
import { GET_TASKS } from "../queries/taskQueries";

export default function DeleteTask({ id, userId }: { id: number, userId: number }) {
    const [deleteTask] = useMutation<{deleteTask: Task}>(DELETE_TASK)
    const navigate = useNavigate()

    const handleDeleteTask = async() => {
        try {
            await deleteTask({
                variables: {id},
                refetchQueries: [{query: GET_TASKS, variables: {userId}}]
            })
            alert('タスクを削除しました。')
        } catch (err: unknown) {
            if(err instanceof Error && err.message === 'Unauthorized') {
                localStorage.removeItem('token')
                alert('セッションの有効期限が切れました。再度ログインしてください。')
                navigate('/login')
                return
            }
            alert('タスクの削除に失敗しました。')
        }
    }
    
    return (
        <div>
            <Tooltip title="削除する">
                <IconButton onClick={handleDeleteTask}>
                    <DeleteIcon />
                </IconButton>
            </Tooltip>
        </div>
    )
}
