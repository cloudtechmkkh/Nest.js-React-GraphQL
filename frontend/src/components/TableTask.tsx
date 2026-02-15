import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Task } from "../types/task"
import EditTask from "./EditTask"
import DeleteTask from "./DeleteTask"

export default function TableTask({tasks, userId}: {tasks: Task[] | undefined, userId: number}) {
  return (
    <div>
        <Table className="w-full max-w-2xl mx-auto mt-3">
      <TableCaption>A list of your recent tasks.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[100px]">Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks?.map((task) => (
          <TableRow key={task.id}>
            <TableCell className="font-medium">{task.name}</TableCell>
            <TableCell>{task.status}</TableCell>
            <TableCell>{task.dueDate}</TableCell>
            <TableCell className="text-right flex item-center justify-end">
                <EditTask task={task} userId={userId} />
                <DeleteTask id={task.id} userId={userId}/>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      {/* <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">{tasks?.length}</TableCell>
        </TableRow>
      </TableFooter> */}
    </Table>
    </div>
  )
}
