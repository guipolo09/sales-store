import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { TextInput, Button, useTheme, HelperText, IconButton, Snackbar } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { ClientesStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { clienteRepository } from '../../../database/repositories/clienteRepository';
import { useClientes } from '../hooks/useClientes';
import { spacing } from '../../../shared/theme';
import { MENSAGENS } from '../../../shared/constants/messages';

type Nav = NativeStackNavigationProp<ClientesStackParamList, 'ClienteForm'>;
type Route = RouteProp<ClientesStackParamList, 'ClienteForm'>;

export function ClienteFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const theme = useTheme();
  const { criarCliente, atualizarCliente } = useClientes();
  const editId = route.params?.clienteId;
  const isEdit = !!editId;

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [endereco, setEndereco] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [fotoUri, setFotoUri] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phoneWarning, setPhoneWarning] = useState('');

  useEffect(() => {
    if (editId) {
      const c = clienteRepository.findById(editId);
      if (c) {
        setNome(c.nome);
        setTelefone(c.telefone ?? '');
        setEmail(c.email ?? '');
        setEndereco(c.endereco ?? '');
        setDataNascimento(c.data_nascimento ?? '');
        setObservacoes(c.observacoes ?? '');
        setFotoUri(c.foto_uri ?? undefined);
      }
    }
  }, [editId]);

  useEffect(() => {
    if (telefone.length >= 10) {
      const existing = clienteRepository.findByTelefone(telefone);
      if (existing && existing.id !== editId) {
        setPhoneWarning(MENSAGENS.TELEFONE_DUPLICADO);
      } else {
        setPhoneWarning('');
      }
    } else {
      setPhoneWarning('');
    }
  }, [telefone, editId]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true });
    if (!result.canceled) setFotoUri(result.assets[0].uri);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!nome.trim()) e.nome = MENSAGENS.CAMPO_OBRIGATORIO;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const data = {
      nome: nome.trim(),
      telefone: telefone.trim() || undefined,
      email: email.trim() || undefined,
      endereco: endereco.trim() || undefined,
      data_nascimento: dataNascimento.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
      foto_uri: fotoUri,
    };
    if (isEdit) {
      atualizarCliente(editId!, data);
    } else {
      criarCliente(data);
    }
    navigation.goBack();
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <View style={styles.fotoSection}>
            {fotoUri ? (
              <Image source={{ uri: fotoUri }} style={styles.foto} />
            ) : (
              <View style={[styles.fotoPlaceholder, { backgroundColor: theme.colors.surfaceVariant }]}>
                <IconButton icon="camera" size={32} onPress={pickImage} />
              </View>
            )}
            <Button mode="text" onPress={pickImage}>{fotoUri ? 'Trocar foto' : 'Adicionar foto'}</Button>
          </View>

          <TextInput label="Nome *" value={nome} onChangeText={setNome} mode="outlined" error={!!errors.nome} />
          {errors.nome && <HelperText type="error">{errors.nome}</HelperText>}

          <TextInput label="Telefone / WhatsApp" value={telefone} onChangeText={setTelefone} mode="outlined" keyboardType="phone-pad" />
          {phoneWarning && <HelperText type="error">{phoneWarning}</HelperText>}

          <TextInput label="E-mail" value={email} onChangeText={setEmail} mode="outlined" keyboardType="email-address" autoCapitalize="none" />
          <TextInput label="Endereco" value={endereco} onChangeText={setEndereco} mode="outlined" />
          <TextInput label="Data de nascimento (AAAA-MM-DD)" value={dataNascimento} onChangeText={setDataNascimento} mode="outlined" keyboardType="numeric" />
          <TextInput label="Observacoes / Preferencias" value={observacoes} onChangeText={setObservacoes} mode="outlined" multiline numberOfLines={3} />

          <Button mode="contained" onPress={handleSave} style={styles.button}>
            {isEdit ? 'Salvar alteracoes' : 'Cadastrar cliente'}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md, paddingBottom: spacing.xxxl },
  fotoSection: { alignItems: 'center', marginBottom: spacing.sm },
  foto: { width: 100, height: 100, borderRadius: 50 },
  fotoPlaceholder: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  button: { marginTop: spacing.lg, minHeight: 48, justifyContent: 'center' },
});
