export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 rounded-lg p-4 flex items-start gap-3 transition-colors">
      <span className="material-symbols-outlined">error</span>
      <div className="flex-1 text-sm font-semibold">{message}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-red-700 dark:text-red-400 hover:opacity-70"
          aria-label="Dismiss"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      )}
    </div>
  );
}
