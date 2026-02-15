import { useState } from "react";
import type { Task } from "../types/task";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import EditIcon from '@mui/icons-material/Edit';
import DialogTitle from "@mui/material/DialogTitle";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import { useMutation } from "@apollo/client/react";
import { UPDATE_TASK } from "../mutations/taskMutations";
import { GET_TASKS } from "../queries/taskQueries";
import { useNavigate } from "react-router-dom";

export default function EditTask({ task, userId }: { task: Task, userId: number }) {
    const [name, setName] = useState(task.name)
    const [dueDate, setDueDate] = useState(task.dueDate)
    const [status, setStatus] = useState(task.status)
    const [description, setDescription] = useState(task.description)
    const [isInvalidName, setIsInvalidName] = useState(false)
    const [isInvalidDueDate, setIsInvalidDueDate] = useState(false)
    const [open, setOpen] = useState(false)
    const [updateTask] = useMutation<{ updateTask: Task }>(UPDATE_TASK)
    const navigate = useNavigate()

    const handleOpen = () => {
        setOpen(true)
    }

    const handleClose = () => {
        setOpen(false)
        resetState()
    }

    const resetState = () => {
        setName(task.name)
        setDueDate(task.dueDate)
        setStatus(task.status)
        setDescription(task.description)
        setIsInvalidName(false)
        setIsInvalidDueDate(false)
    }

    const handleEditTask = async() => {
        let canEdit = true

        if(name.length === 0) {
            canEdit = false;
            setIsInvalidName(true)
        } else {
            setIsInvalidName(false)
        }

        if(!Date.parse(dueDate)) {
            canEdit = false;
            setIsInvalidDueDate(true)
        } else {
            setIsInvalidDueDate(false)
        }

        if(canEdit) {
            const updateTaskInput = { id: task.id, name, dueDate, description, status }
            try {
                await updateTask({
                    variables: {updateTaskInput},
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
                alert('タスクの更新に失敗しました。')
            }
        }
    }

    return (
        <div>
            <Tooltip title='編集'>
                <IconButton onClick={handleOpen} >
                    <EditIcon color="action" />
                </IconButton>
            </Tooltip>
            <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Edit Task</DialogTitle>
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
          <Button onClick={handleEditTask}>
            Edit Task
          </Button>
        </DialogActions>
      </Dialog>
        </div>
    )
}
