import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import TextField from "@mui/material/TextField"
import { useState } from "react"
import { GET_TASKS } from "../queries/taskQueries"
import { useMutation } from "@apollo/client/react"
import { CREATE_TASK } from "../mutations/taskMutations"
import type { Task } from "../types/task"
import { useNavigate } from "react-router-dom"

export default function AddTask({userId}: {userId: number}) {
    const [open, setOpen] = useState(false)
    const [name, setName] = useState('')
    const [dueDate, setDueDate] = useState('')
    const [description, setDescription] = useState('')
    const [isInvalidName, setIsInvalidName] = useState(false)
    const [isInvalidDueDate, setIsInvalidDueDate] = useState(false)
    const [createTask] = useMutation<{ createTask: Task }>(CREATE_TASK)
    const navigate = useNavigate()

    const resetState = () => {
        setName('')
        setDueDate('')
        setDescription('')
        setIsInvalidName(false)
        setIsInvalidDueDate(false)
    }

    const handleAddTask = async () => {
        let canAdd = true

        if(name.length === 0) {
           canAdd = false;
           setIsInvalidName(true)
        } else {
            setIsInvalidName(false)
        }

        if(!Date.parse(dueDate)) {
            canAdd = false;
            setIsInvalidDueDate(true)
        } else {
            setIsInvalidDueDate(false)
        }

        if(canAdd) {
            const createTaskInput = { name, dueDate, description, userId}
            try {
                await createTask({
                    variables: {createTaskInput},
                    refetchQueries: [{query: GET_TASKS, variables: {userId}}]
                })
                resetState()
                setOpen(false)
            } catch (error: unknown) {
                if(error instanceof Error && error.message === 'Unauthorized') {
                    localStorage.removeItem('token')
                    alert('セッションの有効期限が切れました。再度ログインしてください。')
                    navigate('/login')
                    return
                }
                alert('タスクの作成に失敗しました。')
            }
        } 
    }

    const handleOpen = () => {
        setOpen(true)
    }

    const handleClose = () => {
        resetState()
        setOpen(false)
    }

  return (
    <div className="w-full max-w-xl mx-auto mt-3">
         <Button variant="outlined" onClick={handleOpen}>
        タスクを追加
      </Button>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Add Task</DialogTitle>
        <DialogContent>
            <TextField
              autoFocus
              required
              margin="dense"
              id="name"
              name="name"
              label="Name"
              type="text"
              fullWidth
              variant="standard"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={isInvalidName}
              helperText={isInvalidName ? '名前を入力してください' : ''}
            />
            <TextField
              autoFocus
              required
              margin="dense"
              id="dueDate"
              name="dueDate"
              type="date"
              fullWidth
              variant="standard"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              error={isInvalidDueDate}
              helperText={isInvalidDueDate ? '有効な日付を入力してください' : ''}
            />
            <TextField
              autoFocus
              required
              margin="dense"
              id="description"
              name="description"
              label="Description"
              type="text"
              fullWidth
              variant="standard"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleAddTask}>
            Add Task
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
