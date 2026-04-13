export default function QuantitySelector({
  quantity,
  onDecrease,
  onIncrease,
  min = 1,
  size = 'md',
}) {
  const sizeClasses =
    size === 'sm'
      ? 'text-sm h-8 px-3 gap-3'
      : 'text-base h-10 px-4 gap-4';

  const btnSize = size === 'sm' ? 'w-6 h-6 text-base' : 'w-7 h-7 text-lg';

  return (
    <div
      className={`inline-flex items-center justify-between rounded-full bg-surface-container-high dark:bg-zinc-800 text-primary dark:text-orange-400 font-bold ${sizeClasses} transition-colors`}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        className={`${btnSize} flex items-center justify-center rounded-full hover:bg-white/60 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed active:scale-90 transition`}
        aria-label="Decrease quantity"
      >
        <span className="material-symbols-outlined !text-lg">remove</span>
      </button>
      <span className="min-w-[1.25rem] text-center tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        className={`${btnSize} flex items-center justify-center rounded-full hover:bg-white/60 dark:hover:bg-white/10 active:scale-90 transition`}
        aria-label="Increase quantity"
      >
        <span className="material-symbols-outlined !text-lg">add</span>
      </button>
    </div>
  );
}
