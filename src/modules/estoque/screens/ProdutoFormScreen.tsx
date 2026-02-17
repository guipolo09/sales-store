import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { TextInput, Button, Text, useTheme, HelperText, IconButton } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { EstoqueStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { produtoRepository } from '../../../database/repositories/produtoRepository';
import { useProdutos } from '../hooks/useProdutos';
import { useCategorias } from '../hooks/useCategorias';
import { spacing } from '../../../shared/theme';
import { MENSAGENS } from '../../../shared/constants/messages';

type Nav = NativeStackNavigationProp<EstoqueStackParamList, 'ProdutoForm'>;
type Route = RouteProp<EstoqueStackParamList, 'ProdutoForm'>;

export function ProdutoFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const theme = useTheme();
  const { criarProduto, atualizarProduto } = useProdutos();
  const { categorias } = useCategorias();
  const editId = route.params?.produtoId;
  const isEdit = !!editId;

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [marca, setMarca] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [precoCusto, setPrecoCusto] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  const [quantidadeInicial, setQuantidadeInicial] = useState('');
  const [estoqueMinimo, setEstoqueMinimo] = useState('5');
  const [categoriaId, setCategoriaId] = useState<number | undefined>();
  const [fotoUri, setFotoUri] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [margemAlerta, setMargemAlerta] = useState(false);

  useEffect(() => {
    if (editId) {
      const produto = produtoRepository.findById(editId);
      if (produto) {
        setNome(produto.nome);
        setDescricao(produto.descricao ?? '');
        setMarca(produto.marca ?? '');
        setCodigoBarras(produto.codigo_barras ?? '');
        setPrecoCusto(String(produto.preco_custo));
        setPrecoVenda(String(produto.preco_venda));
        setEstoqueMinimo(String(produto.estoque_minimo));
        setCategoriaId(produto.categoria_id ?? undefined);
        setFotoUri(produto.foto_uri ?? undefined);
      }
    }
  }, [editId]);

  useEffect(() => {
    const custo = parseFloat(precoCusto) || 0;
    const venda = parseFloat(precoVenda) || 0;
    setMargemAlerta(venda > 0 && custo > 0 && venda < custo);
  }, [precoCusto, precoVenda]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled) {
      setFotoUri(result.assets[0].uri);
    }
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!nome.trim()) e.nome = MENSAGENS.CAMPO_OBRIGATORIO;
    if (!precoCusto || parseFloat(precoCusto) < 0) e.precoCusto = 'Informe o preco de custo';
    if (!precoVenda || parseFloat(precoVenda) < 0) e.precoVenda = 'Informe o preco de venda';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    const data = {
      nome: nome.trim(),
      descricao: descricao.trim() || undefined,
      marca: marca.trim() || undefined,
      codigo_barras: codigoBarras.trim() || undefined,
      preco_custo: parseFloat(precoCusto),
      preco_venda: parseFloat(precoVenda),
      estoque_minimo: parseInt(estoqueMinimo) || 5,
      categoria_id: categoriaId,
      foto_uri: fotoUri,
    };

    if (isEdit) {
      atualizarProduto(editId!, data);
    } else {
      const qtdInicial = parseInt(quantidadeInicial) || 0;
      criarProduto({ ...data, quantidade_estoque: qtdInicial });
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
            <Button mode="text" onPress={pickImage}>
              {fotoUri ? 'Trocar foto' : 'Adicionar foto'}
            </Button>
          </View>

          <TextInput label="Nome *" value={nome} onChangeText={setNome} mode="outlined" error={!!errors.nome} />
          {errors.nome && <HelperText type="error">{errors.nome}</HelperText>}

          <TextInput label="Descricao" value={descricao} onChangeText={setDescricao} mode="outlined" multiline />
          <TextInput label="Marca" value={marca} onChangeText={setMarca} mode="outlined" />
          <TextInput label="Codigo de barras" value={codigoBarras} onChangeText={setCodigoBarras} mode="outlined" />

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <TextInput label="Preco custo *" value={precoCusto} onChangeText={setPrecoCusto} mode="outlined" keyboardType="numeric" error={!!errors.precoCusto} left={<TextInput.Affix text="R$" />} />
              {errors.precoCusto && <HelperText type="error">{errors.precoCusto}</HelperText>}
            </View>
            <View style={styles.halfInput}>
              <TextInput label="Preco venda *" value={precoVenda} onChangeText={setPrecoVenda} mode="outlined" keyboardType="numeric" error={!!errors.precoVenda} left={<TextInput.Affix text="R$" />} />
              {errors.precoVenda && <HelperText type="error">{errors.precoVenda}</HelperText>}
            </View>
          </View>
          {margemAlerta && (
            <HelperText type="error">{MENSAGENS.PRECO_MARGEM_NEGATIVA}</HelperText>
          )}

          <View style={styles.row}>
            {!isEdit && (
              <View style={styles.halfInput}>
                <TextInput label="Qtd. inicial" value={quantidadeInicial} onChangeText={setQuantidadeInicial} mode="outlined" keyboardType="numeric" />
              </View>
            )}
            <View style={isEdit ? { flex: 1 } : styles.halfInput}>
              <TextInput label="Estoque minimo" value={estoqueMinimo} onChangeText={setEstoqueMinimo} mode="outlined" keyboardType="numeric" />
            </View>
          </View>

          <Button mode="contained" onPress={handleSave} style={styles.button}>
            {isEdit ? 'Salvar alteracoes' : 'Cadastrar produto'}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  fotoSection: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  foto: {
    width: 120,
    height: 120,
    borderRadius: 12,
  },
  fotoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  button: {
    marginTop: spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
  },
});
