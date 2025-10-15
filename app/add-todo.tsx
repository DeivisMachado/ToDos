import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTodos } from '../src/hooks/useTodos';

export default function AddTodoScreen() {
  const [todoText, setTodoText] = useState('');
  const [userId, setUserId] = useState('');
  const { addTodo, loading } = useTodos();
  const router = useRouter();

  const handleAddTodo = async () => {
    if (!todoText.trim() || !userId.trim()) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    const newTodo = {
      todo: todoText,
      completed: false,
      userId: parseInt(userId, 10),
    };

    const result = await addTodo(newTodo);

    if (result) {
      Alert.alert('Sucesso', `Tarefa "${result.todo}" adicionada com o ID: ${result.id}`);
      router.back();
    } else {
      Alert.alert('Erro', 'Não foi possível adicionar a tarefa.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Adicionar Nova Tarefa</Text>

      <Text style={styles.label}>Descrição da Tarefa:</Text>
      <TextInput
        placeholder="Ex: Estudar React Native"
        value={todoText}
        onChangeText={setTodoText}
        style={styles.input}
      />

      <Text style={styles.label}>ID do Usuário:</Text>
      <TextInput
        placeholder="Ex: 1"
        value={userId}
        onChangeText={setUserId}
        keyboardType="numeric"
        style={styles.input}
      />

      <Button
        title={loading ? 'Adicionando...' : 'Adicionar Tarefa'}
        onPress={handleAddTodo}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f0f7',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
    color: '#333',
  },
  label: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
});
