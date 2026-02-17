import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, RadioButton, Text, HelperText, useTheme } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { FinanceiroStackParamList } from '../../../../app/navigation/types';
import { Screen } from '../../../../shared/components/layout/Screen';
import { ConfirmDialog } from '../../../../shared/components/feedback/ConfirmDialog';
import { despesaRepository, categoriaDespesaRepository, fornecedorRepository, Recorrencia } from '../../../../database/repositories/despesaRepository';
import { useContasPagarStore } from '../store/contasPagarStore';
import { spacing } from '../../../../shared/theme';
import { MENSAGENS } from '../../../../shared/constants/messages';
import { today } from '../../../../shared/utils/dateHelpers';

type Route = RouteProp<FinanceiroStackParamList, 'DespesaForm'>;

export function DespesaFormScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const theme = useTheme();
  const { loadDespesas } = useContasPagarStore();
  const editId = route.params?.despesaId;
  const isEdit = !!editId;

  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [dataVencimento, setDataVencimento] = useState(today());
  const [recorrencia, setRecorrencia] = useState<Recorrencia>('unica');
  const [observacao, setObservacao] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    if (editId) {
      const d = despesaRepository.findById(editId);
      if (d) {
        setDescricao(d.descricao);
        setValor(String(d.valor));
        setDataVencimento(d.data_vencimento);
        setRecorrencia(d.recorrencia);
        setObservacao(d.observacao ?? '');
      }
    }
  }, [editId]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!descricao.trim()) e.descricao = MENSAGENS.CAMPO_OBRIGATORIO;
    if (!valor || parseFloat(valor) <= 0) e.valor = 'Informe um valor valido';
    if (!dataVencimento) e.data = 'Informe a data de vencimento';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const data = {
      descricao: descricao.trim(),
      valor: parseFloat(valor),
      data_vencimento: dataVencimento,
      recorrencia,
      observacao: observacao.trim() || undefined,
    };
    if (isEdit) {
      despesaRepository.update(editId!, data);
    } else {
      despesaRepository.create(data);
    }
    loadDespesas();
    navigation.goBack();
  };

  const handleDelete = () => {
    if (editId) despesaRepository.delete(editId);
    loadDespesas();
    setShowDelete(false);
    navigation.goBack();
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <TextInput label="Descricao *" value={descricao} onChangeText={setDescricao} mode="outlined" error={!!errors.descricao} />
          {errors.descricao && <HelperText type="error">{errors.descricao}</HelperText>}

          <TextInput label="Valor *" value={valor} onChangeText={setValor} mode="outlined" keyboardType="numeric" error={!!errors.valor} left={<TextInput.Affix text="R$" />} />
          {errors.valor && <HelperText type="error">{errors.valor}</HelperText>}

          <TextInput label="Data de vencimento (AAAA-MM-DD)" value={dataVencimento} onChangeText={setDataVencimento} mode="outlined" error={!!errors.data} />
          {errors.data && <HelperText type="error">{errors.data}</HelperText>}

          <Text variant="titleSmall" style={{ marginTop: spacing.md }}>Recorrencia</Text>
          <RadioButton.Group value={recorrencia} onValueChange={(v) => setRecorrencia(v as Recorrencia)}>
            <RadioButton.Item label="Unica" value="unica" />
            <RadioButton.Item label="Semanal" value="semanal" />
            <RadioButton.Item label="Mensal" value="mensal" />
            <RadioButton.Item label="Anual" value="anual" />
          </RadioButton.Group>

          <TextInput label="Observacao" value={observacao} onChangeText={setObservacao} mode="outlined" multiline />

          <Button mode="contained" onPress={handleSave} style={styles.button}>
            {isEdit ? 'Salvar' : 'Cadastrar despesa'}
          </Button>
          {isEdit && (
            <Button mode="outlined" textColor={theme.colors.error} onPress={() => setShowDelete(true)} style={styles.button}>
              Excluir despesa
            </Button>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <ConfirmDialog visible={showDelete} title="Excluir despesa" message="Deseja excluir esta despesa?" destructive onConfirm={handleDelete} onCancel={() => setShowDelete(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md, paddingBottom: spacing.xxxl },
  button: { marginTop: spacing.md, minHeight: 48, justifyContent: 'center' },
});
