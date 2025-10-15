export interface User {
  id: number;
  firstName: string;
  lastName: string;
}

export interface Todo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
  user?: User;
}

export interface TodosApiResponse {
  todos: Todo[];
  total: number;
  skip: number;
  limit: number;
}

export interface NewTodoPayload {
  todo: string;
  completed: boolean;
  userId: number;
}

export interface UpdateTodoPayload {
  completed?: boolean;
  todo?: string;
}