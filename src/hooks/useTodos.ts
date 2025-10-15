import { useCallback, useState } from 'react';
import { NewTodoPayload, Todo, TodosApiResponse, UpdateTodoPayload } from '../types/todo';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export function useTodos() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getTodos = useCallback(async (limit: number, skip: number): Promise<TodosApiResponse> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/todos?limit=${limit}&skip=${skip}`);
      if (!response.ok) {
        throw new Error('Falha ao buscar os dados.');
      }
      const data: TodosApiResponse = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro desconhecido.');
      return { todos: [], total: 0, skip: 0, limit: 0 };
    } finally {
      setLoading(false);
    }
  }, []);

  const addTodo = useCallback(async (newTodo: NewTodoPayload): Promise<Todo | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/todos/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      if (!response.ok) {
        throw new Error('Falha ao adicionar o item.');
      }
      const addedTodo = await response.json();
      return addedTodo;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro desconhecido.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTodo = useCallback(async (id: number, updates: UpdateTodoPayload): Promise<Todo | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) {
        throw new Error('Falha ao atualizar o item.');
      }
      const updatedTodo = await response.json();
      return updatedTodo;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro desconhecido.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTodo = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Falha ao deletar o item.');
      }
      const data = await response.json();
      return data.isDeleted;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro desconhecido.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return { getTodos, addTodo, updateTodo, deleteTodo, loading, error };
}
