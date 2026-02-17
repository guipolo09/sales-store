import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Icon } from 'react-native-paper';
import { spacing } from '../theme';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Icon source="alert-circle" size={64} color="#F44336" />
          <Text variant="headlineSmall" style={styles.title}>Algo deu errado</Text>
          <Text variant="bodyMedium" style={styles.message}>
            Ocorreu um erro inesperado. Tente novamente.
          </Text>
          {__DEV__ && this.state.error && (
            <Text variant="bodySmall" style={styles.errorDetail}>
              {this.state.error.message}
            </Text>
          )}
          <Button mode="contained" onPress={this.handleReset} style={styles.button}>
            Tentar Novamente
          </Button>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  title: { marginTop: spacing.lg, fontWeight: 'bold' },
  message: { marginTop: spacing.sm, textAlign: 'center', color: '#666' },
  errorDetail: { marginTop: spacing.md, color: '#999', fontFamily: 'monospace', textAlign: 'center' },
  button: { marginTop: spacing.xl },
});
