import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme, DataTable } from 'react-native-paper';
import { spacing } from '../../../shared/theme';

interface Coluna {
  titulo: string;
  key: string;
  numeric?: boolean;
}

interface Props {
  titulo: string;
  colunas: Coluna[];
  dados: Record<string, any>[];
  renderCell?: (key: string, valor: any, row: Record<string, any>) => React.ReactNode;
}

export const TabelaResumo = memo(function TabelaResumo({ titulo, colunas, dados, renderCell }: Props) {
  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.titulo}>{titulo}</Text>
      <DataTable>
        <DataTable.Header>
          {colunas.map((c) => (
            <DataTable.Title key={c.key} numeric={c.numeric}>{c.titulo}</DataTable.Title>
          ))}
        </DataTable.Header>
        {dados.map((row, i) => (
          <DataTable.Row key={i}>
            {colunas.map((c) => (
              <DataTable.Cell key={c.key} numeric={c.numeric}>
                {renderCell ? renderCell(c.key, row[c.key], row) : String(row[c.key] ?? '')}
              </DataTable.Cell>
            ))}
          </DataTable.Row>
        ))}
      </DataTable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { marginHorizontal: spacing.lg, marginBottom: spacing.lg },
  titulo: { marginBottom: spacing.sm, fontWeight: 'bold' },
});
