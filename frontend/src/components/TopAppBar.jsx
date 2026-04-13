import ThemeToggle from './ThemeToggle.jsx';

export default function TopAppBar({ tableNumber }) {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl flex justify-between items-center px-4 sm:px-6 py-3 sm:py-4 transition-colors">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="material-symbols-outlined text-orange-700 dark:text-orange-400 text-xl sm:text-2xl shrink-0">
          restaurant
        </span>
        <span className="font-headline font-black tracking-tighter text-orange-700 dark:text-orange-400 text-sm sm:text-base truncate">
          The Culinary Editorial
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <ThemeToggle />
        {tableNumber && (
          <div className="bg-orange-100 dark:bg-orange-500/20 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full">
            <span className="font-headline font-bold text-xs sm:text-sm text-orange-700 dark:text-orange-400">
              Table {tableNumber}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
