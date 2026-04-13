import { useTheme } from '../context/ThemeContext.jsx';

export default function ThemeToggle({ variant = 'light' }) {
  const { dark, toggle } = useTheme();

  const base =
    variant === 'dark'
      ? 'w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90 hover:bg-white/10'
      : 'w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90 hover:bg-zinc-200 dark:hover:bg-zinc-700';

  return (
    <button type="button" onClick={toggle} className={base} aria-label="Toggle theme">
      <span className={`material-symbols-outlined text-lg ${
        variant === 'dark' ? 'text-zinc-300' : 'text-zinc-600 dark:text-zinc-300'
      }`}>
        {dark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
}
