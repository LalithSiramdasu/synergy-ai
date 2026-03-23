import { useThemeStore } from '../../store/theme';

export const ThemeToggle = () => {
  const mode = useThemeStore((state) => state.mode);
  const toggleMode = useThemeStore((state) => state.toggleMode);

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      aria-pressed={mode === 'dark'}
      onClick={toggleMode}
      className={`theme-toggle ${mode === 'dark' ? 'theme-toggle--dark' : 'theme-toggle--light'}`}
    >
      <span className="theme-toggle__track" aria-hidden>
        <span className="theme-toggle__icon theme-toggle__icon--moon" aria-hidden>
          🌙
        </span>
        <span className="theme-toggle__icon theme-toggle__icon--sun" aria-hidden>
          ☀️
        </span>
        <span className="theme-toggle__thumb" />
      </span>
      <span className="theme-toggle__label">{mode === 'dark' ? 'Night' : 'Day'}</span>
    </button>
  );
};
