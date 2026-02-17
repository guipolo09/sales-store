import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'auto' | 'light' | 'dark';

interface UserPreferencesState {
  themeMode: ThemeMode;
  userName: string;
  userEmail: string;
  setThemeMode: (mode: ThemeMode) => void;
  setUserName: (name: string) => void;
  setUserEmail: (email: string) => void;
}

export const useUserPreferencesStore = create<UserPreferencesState>()(
  persist(
    (set) => ({
      themeMode: 'auto',
      userName: '',
      userEmail: '',
      setThemeMode: (mode) => set({ themeMode: mode }),
      setUserName: (name) => set({ userName: name }),
      setUserEmail: (email) => set({ userEmail: email }),
    }),
    {
      name: 'user-preferences',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
