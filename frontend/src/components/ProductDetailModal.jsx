import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext.jsx';
import formatCurrency from '../utils/formatCurrency.js';

export default function ProductDetailModal({ product, onClose }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!product) return null;

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  const hasIngredients =
    product.ingredients && product.ingredients.length > 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn" />

      {/* Modal — always centered */}
      <div
        className="relative z-10 w-full max-w-lg bg-surface-container-lowest dark:bg-zinc-900 rounded-2xl max-h-[90vh] overflow-y-auto animate-slideUp shadow-2xl border border-zinc-200 dark:border-zinc-800 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/60 active:scale-90 transition-all"
          aria-label="Close"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>

        {/* Product image */}
        <div className="w-full aspect-[16/10] overflow-hidden rounded-t-2xl relative">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {/* Category badge */}
          {product.category && (
            <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
              {product.category}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6">
          {/* Name */}
          <h2 className="text-xl sm:text-2xl font-black font-headline text-on-surface dark:text-white tracking-tight leading-tight mb-1">
            {product.name}
          </h2>

          {/* Price */}
          <div className="text-2xl sm:text-3xl font-black text-primary dark:text-orange-400 tabular-nums mb-4">
            {formatCurrency(product.price)}
          </div>

          {/* Description */}
          {product.description && (
            <div className="mb-4">
              <h3 className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500 mb-1.5">
                About this dish
              </h3>
              <p className="text-sm sm:text-base text-on-surface-variant dark:text-zinc-400 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Ingredients */}
          {hasIngredients && (
            <div className="mb-5">
              <h3 className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500 mb-2">
                Ingredients
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="inline-flex items-center gap-1 bg-orange-50 dark:bg-orange-500/10 text-orange-800 dark:text-orange-300 text-xs font-semibold px-2.5 py-1 rounded-full"
                  >
                    <span className="material-symbols-outlined !text-sm">eco</span>
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-zinc-200 dark:border-zinc-800 my-4" />

          {/* Quantity & Add to Cart */}
          <div className="flex items-center gap-3">
            {/* Quantity controls */}
            <div className="inline-flex items-center gap-3 bg-surface-container-high dark:bg-zinc-800 rounded-full px-3 h-12 transition-colors">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-8 h-8 flex items-center justify-center rounded-full text-primary dark:text-orange-400 hover:bg-white/60 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed active:scale-90 transition"
                aria-label="Decrease quantity"
              >
                <span className="material-symbols-outlined !text-xl">remove</span>
              </button>
              <span className="min-w-[1.5rem] text-center font-bold text-lg text-on-surface dark:text-zinc-100 tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-primary dark:text-orange-400 hover:bg-white/60 dark:hover:bg-white/10 active:scale-90 transition"
                aria-label="Increase quantity"
              >
                <span className="material-symbols-outlined !text-xl">add</span>
              </button>
            </div>

            {/* Add to Cart button */}
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 bg-gradient-to-r from-primary to-primary-container text-on-primary py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
              {added ? (
                <>
                  <span className="material-symbols-outlined filled text-lg">check_circle</span>
                  Added!
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-lg">shopping_bag</span>
                  Add to Cart — {formatCurrency(product.price * quantity)}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
