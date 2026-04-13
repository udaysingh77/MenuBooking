import { useCart } from '../context/CartContext.jsx';
import formatCurrency from '../utils/formatCurrency.js';

export default function ProductCard({ product, onSelect }) {
  const { items, addItem, updateQuantity, removeItem } = useCart();
  const cartItem = items.find((it) => it._id === product._id);
  const qty = cartItem ? cartItem.quantity : 0;
  const unavailable = product.isAvailable === false;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (unavailable) return;
    addItem(product, 1);
  };

  const handleIncrease = (e) => {
    e.stopPropagation();
    updateQuantity(product._id, qty + 1);
  };

  const handleDecrease = (e) => {
    e.stopPropagation();
    if (qty <= 1) {
      removeItem(product._id);
    } else {
      updateQuantity(product._id, qty - 1);
    }
  };

  return (
    <div
      onClick={() => onSelect(product)}
      className={`bg-surface-container-lowest dark:bg-zinc-900 rounded-xl overflow-hidden shadow-[0_4px_20px_rgba(172,44,0,0.05)] dark:shadow-none border border-transparent dark:border-zinc-800 flex flex-col cursor-pointer hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 ${
        unavailable ? 'opacity-60' : ''
      }`}
    >
      {/* Image */}
      <div className="aspect-[4/3] w-full overflow-hidden relative">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover ${unavailable ? 'grayscale' : ''}`}
        />
        {unavailable && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <span className="bg-zinc-900/90 text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
              Sold out
            </span>
          </div>
        )}
        {!unavailable && (
          <div className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-sm rounded-full px-2 py-0.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-white text-xs">open_in_full</span>
            <span className="text-[9px] text-white/80 font-semibold">Details</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <h3 className="font-headline font-black text-sm sm:text-base text-on-surface dark:text-zinc-100 mb-1 tracking-tight leading-tight line-clamp-1">
          {product.name}
        </h3>
        <p className="text-on-surface-variant dark:text-zinc-500 text-xs leading-relaxed mb-3 flex-1 line-clamp-2">
          {product.description}
        </p>

        {/* Price + Quantity row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg sm:text-xl font-black text-primary dark:text-orange-400 tabular-nums">
            {formatCurrency(product.price)}
          </span>

          {unavailable ? (
            <button
              type="button"
              disabled
              className="bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-bold text-xs sm:text-sm cursor-not-allowed"
            >
              Unavailable
            </button>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-bold text-xs sm:text-sm shadow-md shadow-primary/20 hover:scale-105 active:scale-90 transition-transform flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-base">add</span>
              Add
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-surface-container-high dark:bg-zinc-800 rounded-full px-1.5 h-8 transition-colors">
              <button
                type="button"
                onClick={handleDecrease}
                className="w-6 h-6 flex items-center justify-center rounded-full text-primary dark:text-orange-400 hover:bg-white/60 dark:hover:bg-white/10 active:scale-90 transition"
                aria-label="Decrease quantity"
              >
                <span className="material-symbols-outlined !text-[16px]">
                  {qty === 1 ? 'delete' : 'remove'}
                </span>
              </button>
              <span className="min-w-[1rem] text-center font-bold text-sm text-on-surface dark:text-zinc-100 tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={handleIncrease}
                className="w-6 h-6 flex items-center justify-center rounded-full text-primary dark:text-orange-400 hover:bg-white/60 dark:hover:bg-white/10 active:scale-90 transition"
                aria-label="Increase quantity"
              >
                <span className="material-symbols-outlined !text-[16px]">add</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
