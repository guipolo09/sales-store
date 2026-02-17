import React, { useState } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import {
  Text,
  useTheme,
  Avatar,
  TextInput,
  SegmentedButtons,
  Button,
  Divider,
  Surface,
} from 'react-native-paper';
import { Screen } from '../../../shared/components/layout/Screen';
import { spacing } from '../../../shared/theme';
import { useUserPreferencesStore, type ThemeMode } from '../store/userPreferencesStore';
import { useAuthStore } from '../../auth/store/authStore';

export function PerfilScreen() {
  const theme = useTheme();
  const { themeMode, userName, userEmail, setThemeMode, setUserName, setUserEmail } =
    useUserPreferencesStore();
  const logout = useAuthStore((s) => s.logout);

  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [nameValue, setNameValue] = useState(userName);
  const [emailValue, setEmailValue] = useState(userEmail);

  const initials = userName
    ? userName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '';

  const saveName = () => {
    setUserName(nameValue.trim());
    setEditingName(false);
  };

  const saveEmail = () => {
    setUserEmail(emailValue.trim());
    setEditingEmail(false);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          {initials ? (
            <Avatar.Text
              size={80}
              label={initials}
              style={{ backgroundColor: theme.colors.primaryContainer }}
              labelStyle={{ color: theme.colors.onPrimaryContainer }}
            />
          ) : (
            <Avatar.Icon
              size={80}
              icon="account"
              style={{ backgroundColor: theme.colors.primaryContainer }}
              color={theme.colors.onPrimaryContainer}
            />
          )}
        </View>

        {/* Nome */}
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Nome
          </Text>
          {editingName ? (
            <View style={styles.editRow}>
              <TextInput
                mode="outlined"
                value={nameValue}
                onChangeText={setNameValue}
                onSubmitEditing={saveName}
                style={styles.input}
                autoFocus
              />
              <Button mode="contained-tonal" onPress={saveName}>
                Salvar
              </Button>
            </View>
          ) : (
            <View style={styles.displayRow}>
              <Text variant="bodyLarge">{userName || 'Toque para definir'}</Text>
              <Button mode="text" onPress={() => setEditingName(true)} icon="pencil">
                Editar
              </Button>
            </View>
          )}
        </Surface>

        {/* Email */}
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Email
          </Text>
          {editingEmail ? (
            <View style={styles.editRow}>
              <TextInput
                mode="outlined"
                value={emailValue}
                onChangeText={setEmailValue}
                onSubmitEditing={saveEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                autoFocus
              />
              <Button mode="contained-tonal" onPress={saveEmail}>
                Salvar
              </Button>
            </View>
          ) : (
            <View style={styles.displayRow}>
              <Text variant="bodyLarge">{userEmail || 'Toque para definir'}</Text>
              <Button mode="text" onPress={() => setEditingEmail(true)} icon="pencil">
                Editar
              </Button>
            </View>
          )}
        </Surface>

        <Divider style={styles.divider} />

        {/* Tema */}
        <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <Text variant="labelLarge" style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>
            Tema
          </Text>
          <SegmentedButtons
            value={themeMode}
            onValueChange={(value) => setThemeMode(value as ThemeMode)}
            buttons={[
              { value: 'auto', label: 'Automatico', icon: 'cellphone' },
              { value: 'light', label: 'Claro', icon: 'white-balance-sunny' },
              { value: 'dark', label: 'Escuro', icon: 'moon-waning-crescent' },
            ]}
          />
        </Surface>

        <Divider style={styles.divider} />

        {/* Logout */}
        <Button
          mode="outlined"
          onPress={logout}
          icon="logout"
          textColor={theme.colors.error}
          style={[styles.logoutButton, { borderColor: theme.colors.error }]}
        >
          Sair da conta
        </Button>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  card: {
    padding: spacing.lg,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  input: {
    flex: 1,
  },
  displayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  divider: {
    marginVertical: spacing.sm,
  },
  logoutButton: {
    marginTop: spacing.lg,
  },
});
