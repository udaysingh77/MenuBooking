import QuantitySelector from './QuantitySelector.jsx';
import { useCart } from '../context/CartContext.jsx';
import formatCurrency from '../utils/formatCurrency.js';

export default function CartItemRow({ item }) {
  const { updateQuantity, removeItem } = useCart();
  const lineTotal = item.price * item.quantity;

  return (
    <div className="bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 border border-transparent dark:border-zinc-800 transition-colors">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden flex-shrink-0">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-headline font-bold text-sm sm:text-base text-on-surface dark:text-zinc-100 truncate">
          {item.name}
        </h3>
        <div className="text-primary dark:text-orange-400 font-bold tabular-nums text-sm mt-0.5">
          {formatCurrency(item.price)}
        </div>
        <div className="mt-2 flex items-center gap-2 sm:gap-3">
          <QuantitySelector
            quantity={item.quantity}
            onDecrease={() => updateQuantity(item._id, item.quantity - 1)}
            onIncrease={() => updateQuantity(item._id, item.quantity + 1)}
            size="sm"
          />
          <button
            type="button"
            onClick={() => removeItem(item._id)}
            className="text-on-surface-variant dark:text-zinc-500 hover:text-primary dark:hover:text-orange-400 transition-colors"
            aria-label={`Remove ${item.name}`}
          >
            <span className="material-symbols-outlined text-xl">delete</span>
          </button>
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500 mb-0.5">
          Line
        </div>
        <div className="text-base sm:text-lg font-black text-on-surface dark:text-zinc-100 tabular-nums">
          {formatCurrency(lineTotal)}
        </div>
      </div>
    </div>
  );
}
