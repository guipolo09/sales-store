import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, HelperText } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { fornecedorRepository } from '../../../../database/repositories/despesaRepository';
import { spacing } from '../../../../shared/theme';
import { MENSAGENS } from '../../../../shared/constants/messages';

type Route = RouteProp<FinanceiroStackParamList, 'FornecedorForm'>;

export function FornecedorFormScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const editId = route.params?.fornecedorId;
  const isEdit = !!editId;

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [observacao, setObservacao] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editId) {
      const f = fornecedorRepository.findById(editId);
      if (f) {
        setNome(f.nome);
        setTelefone(f.telefone ?? '');
        setEmail(f.email ?? '');
        setCnpj(f.cnpj ?? '');
        setObservacao(f.observacao ?? '');
      }
    }
  }, [editId]);

  const handleSave = () => {
    if (!nome.trim()) { setErrors({ nome: MENSAGENS.CAMPO_OBRIGATORIO }); return; }
    const data = {
      nome: nome.trim(),
      telefone: telefone.trim() || undefined,
      email: email.trim() || undefined,
      cnpj: cnpj.trim() || undefined,
      observacao: observacao.trim() || undefined,
    };
    if (isEdit) fornecedorRepository.update(editId!, data);
    else fornecedorRepository.create(data);
    navigation.goBack();
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <TextInput label="Nome *" value={nome} onChangeText={setNome} mode="outlined" error={!!errors.nome} />
          {errors.nome && <HelperText type="error">{errors.nome}</HelperText>}
          <TextInput label="Telefone" value={telefone} onChangeText={setTelefone} mode="outlined" keyboardType="phone-pad" />
          <TextInput label="E-mail" value={email} onChangeText={setEmail} mode="outlined" keyboardType="email-address" autoCapitalize="none" />
          <TextInput label="CNPJ" value={cnpj} onChangeText={setCnpj} mode="outlined" keyboardType="numeric" />
          <TextInput label="Observacao" value={observacao} onChangeText={setObservacao} mode="outlined" multiline />
          <Button mode="contained" onPress={handleSave} style={styles.button}>{isEdit ? 'Salvar' : 'Cadastrar fornecedor'}</Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md, paddingBottom: spacing.xxxl },
  button: { marginTop: spacing.lg, minHeight: 48, justifyContent: 'center' },
});
