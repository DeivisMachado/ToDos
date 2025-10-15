import { Link } from 'expo-router';
import React, { useCallback, useState, useRef } from 'react';
import { View, Text, FlatList, ActivityIndicator, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTodos } from '../src/hooks/useTodos';
import { useUsers } from '../src/hooks/useUsers';
import { Todo, User } from '../src/types/todo';

export default function TodoListScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const usersMapRef = useRef<Map<number, User>>(new Map());

  const { getTodos, deleteTodo, updateTodo, error: todoError } = useTodos();
  const { getUsersMap, error: userError } = useUsers();

  const PAGE_SIZE = 10;

  const loadTodos = useCallback(async (isInitialLoad = false) => {
    if (isLoading) return;

    if (isInitialLoad) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    const currentSkip = isInitialLoad ? 0 : (page + 1) * PAGE_SIZE;

    if (isInitialLoad && usersMapRef.current.size === 0) {
      usersMapRef.current = await getUsersMap();
    }

    const todosResponse = await getTodos(PAGE_SIZE, currentSkip);

    setTotal(todosResponse.total);

    const combinedData = todosResponse.todos.map((todo) => ({
      ...todo,
      user: usersMapRef.current.get(todo.userId),
    }));

    setTodos(prevTodos => isInitialLoad ? combinedData : [...prevTodos, ...combinedData]);
    setPage(prevPage => isInitialLoad ? 0 : prevPage + 1);

    setIsLoading(false);
    setIsRefreshing(false);
  }, [getTodos, getUsersMap, isLoading, page]);

  useFocusEffect(
    useCallback(() => {
      console.log('Tela de lista focada, carregando dados...');
      loadTodos(true);
    }, []) // Array de dependências vazio para executar apenas uma vez quando focado
  );

  const displayError = todoError || userError;

  const handleDelete = (id: number) => {
    Alert.alert(
      "Deletar Tarefa",
      "Você tem certeza que deseja deletar esta tarefa?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Deletar",
          onPress: async () => {
            const success = await deleteTodo(id);
            if (success) {
              setTodos(currentTodos => currentTodos.filter(todo => todo.id !== id));
              Alert.alert("Sucesso", "Tarefa deletada.");
            } else {
              Alert.alert("Erro", "Não foi possível deletar a tarefa.");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleToggleStatus = async (item: Todo) => {
    const updatedTodo = await updateTodo(item.id, { completed: !item.completed });
    if (updatedTodo) {
      setTodos(currentTodos => currentTodos.map(t => t.id === item.id ? { ...t, completed: updatedTodo.completed } : t));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lista de Tarefas</Text>
      
      <View style={styles.buttonContainer}>
        <Link href="/add-todo" asChild>
          <Button title="Adicionar Nova Tarefa" />
        </Link>
      </View>

      {isRefreshing && todos.length === 0 && <ActivityIndicator size="large" color="#007AFF" />}
      {displayError && <Text style={styles.errorText}>Erro: {displayError}</Text>}

      {!displayError && (
        <FlatList
          data={todos}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.itemContainer}>
              <Text style={styles.itemText}>{item.todo}</Text>
              
              <View style={styles.footer}>
                <Text style={styles.userText}>
                  Usuário: {item.user ? `${item.user.firstName} ${item.user.lastName}` : `ID ${item.userId}`}
                </Text>
                <Text style={[styles.statusText, { color: item.completed ? 'green' : 'orange' }]}>
                  {item.completed ? 'Completa' : 'Pendente'}
                </Text>
              </View>

              <View style={styles.actionsContainer}>
                <TouchableOpacity style={styles.actionButton} onPress={() => handleToggleStatus(item)}>
                  <Text style={styles.actionButtonText}>Mudar Status</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={() => handleDelete(item.id)}>
                  <Text style={styles.actionButtonText}>Deletar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma tarefa encontrada.</Text>}
          onEndReached={() => {
            if (todos.length < total) {
              loadTodos();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isLoading ? <ActivityIndicator style={{ marginVertical: 20 }} size="small" /> : null}
          refreshing={isRefreshing}
          onRefresh={() => loadTodos(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f0f0f7',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  itemContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    justifyContent: 'space-between',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 5,
    backgroundColor: '#007AFF',
    marginLeft: 10,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  itemText: {
    fontSize: 16,
    color: '#444',
  },
  statusText: {
    fontSize: 14,
    marginTop: 4,
    fontStyle: 'italic',
  },
  userText: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
});
