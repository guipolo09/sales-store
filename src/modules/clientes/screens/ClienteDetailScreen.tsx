import React, { useState } from 'react';
import { StyleSheet, FlatList, View, Linking, Image } from 'react-native';
import { Card, Text, Button, List, Divider, useTheme } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ClientesStackParamList } from '../../../app/navigation/types';
import { Screen } from '../../../shared/components/layout/Screen';
import { ConfirmDialog } from '../../../shared/components/feedback/ConfirmDialog';
import { SegmentoBadge } from '../components/SegmentoBadge';
import { ClienteResumoCompras } from '../components/ClienteResumoCompras';
import { useClienteDetail } from '../hooks/useClienteDetail';
import { useClientes } from '../hooks/useClientes';
import { formatCurrency, formatDate, formatPhone } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

type Nav = NativeStackNavigationProp<ClientesStackParamList, 'ClienteDetail'>;
type Route = RouteProp<ClientesStackParamList, 'ClienteDetail'>;

export function ClienteDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const theme = useTheme();
  const { clienteId } = route.params;
  const { resumo, vendas, segmento } = useClienteDetail(clienteId);
  const { desativarCliente } = useClientes();
  const [showDesativar, setShowDesativar] = useState(false);

  const openWhatsApp = () => {
    if (!resumo?.telefone) return;
    const tel = resumo.telefone.replace(/\D/g, '');
    Linking.openURL(`whatsapp://send?phone=55${tel}`);
  };

  const handleDesativar = () => {
    desativarCliente(clienteId);
    navigation.goBack();
  };

  if (!resumo) return null;

  return (
    <Screen>
      <FlatList
        data={vendas}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View>
            <Card style={styles.card}>
              <Card.Content style={styles.profileHeader}>
                {resumo.foto_uri ? (
                  <Image source={{ uri: resumo.foto_uri }} style={styles.foto} />
                ) : (
                  <View style={[styles.avatar, { backgroundColor: theme.colors.primaryContainer }]}>
                    <Text style={{ color: theme.colors.onPrimaryContainer, fontSize: 28, fontWeight: '600' }}>
                      {resumo.nome.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.profileInfo}>
                  <Text variant="headlineSmall">{resumo.nome}</Text>
                  <SegmentoBadge segmento={segmento} />
                  {resumo.telefone && <Text variant="bodyMedium">{formatPhone(resumo.telefone)}</Text>}
                  {resumo.email && <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{resumo.email}</Text>}
                </View>
              </Card.Content>
            </Card>

            <ClienteResumoCompras resumo={resumo} />

            <View style={styles.actions}>
              <Button mode="contained" icon="pencil" onPress={() => navigation.navigate('ClienteForm', { clienteId })} style={styles.actionBtn}>
                Editar
              </Button>
              {resumo.telefone && (
                <Button mode="contained-tonal" icon="whatsapp" onPress={openWhatsApp} style={styles.actionBtn}>
                  WhatsApp
                </Button>
              )}
              <Button mode="outlined" icon="close" onPress={() => setShowDesativar(true)} textColor={theme.colors.error} style={styles.actionBtn}>
                Desativar
              </Button>
            </View>

            <Divider style={{ marginVertical: spacing.lg }} />
            <Text variant="titleMedium" style={{ marginBottom: spacing.sm }}>Historico de compras</Text>
          </View>
        }
        renderItem={({ item }) => (
          <List.Item
            title={formatCurrency(item.total)}
            description={`${formatDate(item.created_at)} - ${item.forma_pagamento}`}
            left={(props) => <List.Icon {...props} icon="receipt" />}
          />
        )}
        contentContainerStyle={styles.list}
      />

      <ConfirmDialog
        visible={showDesativar}
        title="Desativar cliente"
        message="O cliente sera desativado mas seu historico sera mantido. Deseja continuar?"
        destructive
        onConfirm={handleDesativar}
        onCancel={() => setShowDesativar(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  profileHeader: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  foto: { width: 72, height: 72, borderRadius: 36 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  profileInfo: { flex: 1, gap: 4 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: { flex: 1, minHeight: 48, justifyContent: 'center' },
  list: { paddingBottom: spacing.xxxl },
});
