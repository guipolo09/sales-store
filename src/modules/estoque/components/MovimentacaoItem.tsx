import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { List, Text, Icon, useTheme } from 'react-native-paper';
import { MovimentacaoEstoque } from '../../../database/repositories/movimentacaoRepository';
import { formatDateTime } from '../../../shared/utils/formatters';
import { spacing } from '../../../shared/theme';

interface MovimentacaoItemProps {
  item: MovimentacaoEstoque;
}

const tipoConfig = {
  entrada: { icon: 'arrow-down', color: '#2E7D32', label: 'Entrada' },
  saida: { icon: 'arrow-up', color: '#B71C1C', label: 'Saida' },
  ajuste: { icon: 'swap-horizontal', color: '#1565C0', label: 'Ajuste' },
};

export const MovimentacaoItem = memo(function MovimentacaoItem({ item }: MovimentacaoItemProps) {
  const config = tipoConfig[item.tipo];

  return (
    <List.Item
      title={`${config.label} - ${item.quantidade} un.`}
      description={`${item.motivo ?? ''} ${item.observacao ? '- ' + item.observacao : ''}\n${formatDateTime(item.created_at)}`}
      left={(props) => <Icon {...props} source={config.icon} size={24} color={config.color} />}
      titleStyle={{ color: config.color, fontWeight: '600' }}
    />
  );
});
