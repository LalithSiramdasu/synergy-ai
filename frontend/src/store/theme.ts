import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ThemeMode = 'dark' | 'light';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'dark',
      setMode: (mode) => {
        set({ mode });
        document.documentElement.classList.toggle('dark', mode === 'dark');
      },
      toggleMode: () => {
        const next = get().mode === 'dark' ? 'light' : 'dark';
        set({ mode: next });
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
    }),
    {
      name: 'synergy-ai-theme'
    }
  )
);

export const syncThemeFromStore = () => {
  const mode = useThemeStore.getState().mode;
  document.documentElement.classList.toggle('dark', mode === 'dark');
};
