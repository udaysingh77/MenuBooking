import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import formatCurrency from '../utils/formatCurrency.js';

export default function StickyCartBar() {
  const navigate = useNavigate();
  const { totalItems, totalPrice } = useCart();

  if (totalItems === 0) return null;

  return (
    <div className="fixed bottom-20 pb-2 left-0 right-0 z-40 px-3 sm:px-4">
      <div className="max-w-3xl mx-auto bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl rounded-xl p-3 sm:p-4 flex items-center justify-between shadow-[0_20px_50px_rgba(172,44,0,0.12)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-transparent dark:border-zinc-800 transition-colors">
        <div>
          <div className="text-[10px] sm:text-xs uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-400">
            {totalItems} item{totalItems !== 1 ? 's' : ''}
          </div>
          <div className="text-xl sm:text-2xl font-black text-primary dark:text-orange-400 tabular-nums">
            {formatCurrency(totalPrice)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-5 sm:px-8 py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-transform"
        >
          View Cart
        </button>
      </div>
    </div>
  );
}
