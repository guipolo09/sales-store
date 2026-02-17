import React from 'react';
import { Chip } from 'react-native-paper';
import { SegmentoCliente } from '../types/cliente.types';

const segmentoConfig: Record<SegmentoCliente, { label: string; color: string; textColor: string }> = {
  frequente: { label: 'Frequente', color: '#C8E6C9', textColor: '#2E7D32' },
  inativo: { label: 'Inativo', color: '#E0E0E0', textColor: '#616161' },
  devedor: { label: 'Devedor', color: '#FFCDD2', textColor: '#B71C1C' },
  regular: { label: 'Regular', color: '#BBDEFB', textColor: '#1565C0' },
};

interface SegmentoBadgeProps {
  segmento: SegmentoCliente;
}

export function SegmentoBadge({ segmento }: SegmentoBadgeProps) {
  const config = segmentoConfig[segmento];
  return (
    <Chip
      compact
      style={{ backgroundColor: config.color, alignSelf: 'flex-start' }}
      textStyle={{ color: config.textColor, fontSize: 12 }}
    >
      {config.label}
    </Chip>
  );
}
