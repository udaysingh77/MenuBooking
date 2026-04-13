export default function EmptyState({
  icon = 'restaurant',
  title,
  description,
  ctaLabel,
  onCta,
  variant = 'cart',
}) {
  const isCart = variant === 'cart';

  return (
    <div className="bg-surface-container-low dark:bg-zinc-900 rounded-xl p-6 sm:p-10 flex flex-col items-center text-center justify-center min-h-[280px] sm:min-h-[400px] border-0 dark:border dark:border-zinc-800 overflow-hidden relative transition-colors">
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative mb-6 sm:mb-8">
          {isCart ? (
            <>
              <div className="w-28 h-28 sm:w-40 sm:h-40 bg-surface-container-lowest dark:bg-zinc-800 rounded-full flex items-center justify-center shadow-inner relative z-10">
                <span className="material-symbols-outlined text-zinc-300 dark:text-zinc-600 text-5xl sm:text-7xl">
                  {icon}
                </span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-white dark:bg-zinc-800 p-2 sm:p-3 rounded-full shadow-md z-20">
                <span className="material-symbols-outlined text-primary dark:text-orange-400 text-xl sm:text-2xl">
                  sentiment_dissatisfied
                </span>
              </div>
            </>
          ) : (
            <div className="w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center">
              <span className="material-symbols-outlined text-zinc-400 dark:text-zinc-600 text-6xl sm:text-8xl">
                {icon}
              </span>
            </div>
          )}
        </div>
        <h2 className="text-xl sm:text-2xl font-bold font-headline text-on-surface dark:text-zinc-200 mb-2">{title}</h2>
        <p className="text-on-surface-variant dark:text-zinc-500 text-sm sm:text-base max-w-[260px] mb-6 sm:mb-8">
          {description}
        </p>
        {ctaLabel && (
          <button
            type="button"
            onClick={onCta}
            className={
              isCart
                ? 'text-primary dark:text-orange-400 font-bold px-8 py-2 border-2 border-primary/10 dark:border-orange-500/20 rounded-xl hover:bg-primary/5 dark:hover:bg-orange-500/10 transition-colors'
                : 'bg-surface-container-highest dark:bg-zinc-800 text-primary dark:text-orange-400 px-8 py-3 rounded-xl font-bold hover:opacity-80 transition-opacity'
            }
          >
            {ctaLabel}
          </button>
        )}
      </div>
    </div>
  );
}
