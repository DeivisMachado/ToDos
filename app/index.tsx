import { Link } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTodos } from '../src/hooks/useTodos';
import { useUsers } from '../src/hooks/useUsers';
import { Todo } from '../src/types/todo';

export default function TodoListScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const { getTodos, deleteTodo, updateTodo, loading: loadingTodos, error: errorTodos } = useTodos();
  const { getUsersMap, loading: loadingUsers, error: errorUsers } = useUsers();

  const PAGE_SIZE = 10;

  const loadTodos = useCallback(async (isInitialLoad = false) => {
    if (isLoadingMore || (todos.length >= total && total > 0 && !isInitialLoad)) return;

    if (isInitialLoad) {
      setPage(0);
    }

    setIsLoadingMore(true);
    const currentSkip = isInitialLoad ? 0 : page * PAGE_SIZE;

    const [todosResponse, usersMap] = await Promise.all([getTodos(PAGE_SIZE, currentSkip), getUsersMap()]);

    setTotal(todosResponse.total);

    const combinedData = todosResponse.todos.map((todo) => ({
      ...todo,
      user: usersMap.get(todo.userId),
    }));

    setTodos(prevTodos => isInitialLoad ? combinedData : [...prevTodos, ...combinedData]);
    if (!isInitialLoad) {
      setPage(prevPage => prevPage + 1);
    }
    setIsLoadingMore(false);
  }, [getTodos, getUsersMap, isLoadingMore, todos.length, total, page]);

  useFocusEffect(
    useCallback(() => {
      console.log('Tela de lista focada, carregando dados...');
      loadTodos(true);
    }, [loadTodos])
  );

  const isLoading = loadingTodos || loadingUsers;
  const displayError = errorTodos || errorUsers;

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

      {isLoading && <ActivityIndicator size="large" color="#007AFF" />}
      {displayError && <Text style={styles.errorText}>Erro: {displayError}</Text>}

      {!isLoading && !displayError && (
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
          onEndReached={() => loadTodos()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator style={{ marginVertical: 20 }} size="small" /> : null}
          refreshing={loadingTodos && todos.length === 0}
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
