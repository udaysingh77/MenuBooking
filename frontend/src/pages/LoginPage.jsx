import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    try {
      setLoading(true);
      await login(username.trim(), password);
      navigate('/admin/orders', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error || 'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 flex items-center justify-center px-4 sm:px-6 transition-colors relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8 sm:mb-10">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined filled text-white text-2xl sm:text-3xl">
              lock
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-headline text-on-surface dark:text-white tracking-tight mb-2">
            Staff Login
          </h1>
          <p className="text-on-surface-variant dark:text-zinc-500 text-sm">
            Sign in to access the admin panel
          </p>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500 block mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full px-4 py-3.5 rounded-xl bg-surface-container-lowest dark:bg-zinc-900 text-on-surface dark:text-zinc-200 placeholder:text-on-surface-variant/50 dark:placeholder:text-zinc-600 font-body text-base outline-none focus:ring-2 focus:ring-primary/30 dark:focus:ring-orange-500/30 shadow-sm dark:shadow-none border border-transparent dark:border-zinc-800 transition-colors"
              placeholder="Enter username"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500 block mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full px-4 py-3.5 rounded-xl bg-surface-container-lowest dark:bg-zinc-900 text-on-surface dark:text-zinc-200 placeholder:text-on-surface-variant/50 dark:placeholder:text-zinc-600 font-body text-base outline-none focus:ring-2 focus:ring-primary/30 dark:focus:ring-orange-500/30 shadow-sm dark:shadow-none border border-transparent dark:border-zinc-800 transition-colors"
              placeholder="Enter password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
