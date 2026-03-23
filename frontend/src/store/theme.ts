import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ThemeMode = 'dark' | 'light';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const applyModeToDocument = (mode: ThemeMode) => {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = mode;
  document.documentElement.classList.toggle('dark', mode === 'dark');
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'dark',
      setMode: (mode) => {
        set({ mode });
        applyModeToDocument(mode);
      },
      toggleMode: () => {
        const next = get().mode === 'dark' ? 'light' : 'dark';
        set({ mode: next });
        applyModeToDocument(next);
      }
    }),
    {
      name: 'synergy-ai-theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyModeToDocument(state.mode);
        }
      }
    }
  )
);

export const syncThemeFromStore = () => {
  const mode = useThemeStore.getState().mode;
  applyModeToDocument(mode);
};
