export type Task = {
    id: number;
    name: string;
    dueDate: string;
    description: string;
    status: 'pending' | 'in_progress' | 'completed';
    userId: number;
}