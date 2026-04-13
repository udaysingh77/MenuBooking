export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-12 h-12 rounded-full border-4 border-primary/20 dark:border-orange-500/20 border-t-primary dark:border-t-orange-500 animate-spin" />
      <span className="text-on-surface-variant dark:text-zinc-500 text-sm uppercase tracking-widest font-semibold">
        {label}
      </span>
    </div>
  );
}
