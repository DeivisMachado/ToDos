import { useCallback, useState } from 'react';
import { User } from '../types/todo';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

interface UsersApiResponse {
  users: User[];
}

export function useUsers() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getUsersMap = useCallback(async (): Promise<Map<number, User>> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      if (!response.ok) {
        throw new Error('Falha ao buscar os usuários.');
      }
      const data: UsersApiResponse = await response.json();
      const usersMap = new Map(data.users.map((user) => [user.id, user]));
      return usersMap;
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro desconhecido.');
      return new Map();
    } finally {
      setLoading(false);
    }
  }, []);

  return { getUsersMap, loading, error };
}