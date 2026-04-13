import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function AdminTopBar() {
  const navigate = useNavigate();
  const { username, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-zinc-900/90 backdrop-blur-xl flex justify-between items-center px-4 sm:px-6 py-3 transition-colors">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-orange-700 dark:text-orange-400 text-xl">
          admin_panel_settings
        </span>
        <span className="font-headline font-black tracking-tighter text-orange-700 dark:text-white text-sm sm:text-base">
          Staff Panel
        </span>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <span className="text-xs text-on-surface-variant dark:text-zinc-400 font-semibold hidden sm:inline">
          {username}
        </span>
        <span className="w-7 h-7 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center text-orange-700 dark:text-orange-400 font-bold text-xs sm:hidden">
          {username?.[0]?.toUpperCase()}
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300 active:scale-95 transition-all px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <span className="material-symbols-outlined text-sm">logout</span>
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
