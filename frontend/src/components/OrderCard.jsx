import formatCurrency from '../utils/formatCurrency.js';

export default function OrderCard({ order, onStatusChange }) {
  const isPending = order.status === 'Pending';
  const isPreparing = order.status === 'Preparing';
  const isCompleted = order.status === 'Completed';
  const shortId = `#ORD-${order._id.slice(-4).toUpperCase()}`;
  const created = new Date(order.createdAt);
  const timeLabel = created.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const elapsed = Math.floor((Date.now() - created.getTime()) / 60000);
  const elapsedLabel = elapsed < 1 ? 'Just now' : `${elapsed}m ago`;

  const statusConfig = {
    Pending: {
      badge: 'bg-orange-100 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400',
      dot: 'bg-orange-500 dark:bg-orange-400 animate-pulse',
    },
    Preparing: {
      badge: 'bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400',
      dot: 'bg-amber-500 dark:bg-amber-400 animate-pulse',
    },
    Completed: {
      badge: 'bg-zinc-100 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400',
      dot: 'bg-zinc-400 dark:bg-zinc-500',
    },
  };

  const config = statusConfig[order.status];

  return (
    <div
      className={`bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-4 sm:p-5 border border-zinc-200 dark:border-zinc-800 flex flex-col gap-3 transition-colors ${
        isCompleted ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500 mb-0.5">
            Order
          </div>
          <div className="font-headline font-black text-lg text-primary dark:text-orange-400">
            {shortId}
          </div>
          <div className="text-xs text-on-surface-variant dark:text-zinc-500 mt-0.5">
            {timeLabel} · {elapsedLabel}
          </div>
        </div>
        <div className="bg-orange-100 dark:bg-orange-500/10 px-3 py-1 rounded-full shrink-0">
          <span className="font-headline font-bold text-xs text-orange-700 dark:text-orange-400">
            Table {order.tableNumber}
          </span>
        </div>
      </div>

      <div className="bg-surface-container-low dark:bg-zinc-800/50 rounded-lg p-3 flex flex-col gap-1.5">
        {order.items.map((it, idx) => (
          <div
            key={`${it.productId || it.name}-${idx}`}
            className="flex justify-between items-center text-sm"
          >
            <div className="font-semibold text-on-surface dark:text-zinc-200 min-w-0 truncate">
              {it.name}
              <span className="text-on-surface-variant dark:text-zinc-500 font-normal">
                {' '}
                x {it.quantity}
              </span>
            </div>
            <div className="tabular-nums text-on-surface-variant dark:text-zinc-400 shrink-0 ml-2">
              {formatCurrency(it.price * it.quantity)}
            </div>
          </div>
        ))}
        {(order.subtotal || order.tax || order.discount) ? (
          <div className="pt-2 mt-1 border-t border-zinc-200 dark:border-zinc-700 flex flex-col gap-0.5">
            {order.subtotal ? (
              <div className="flex justify-between text-xs text-on-surface-variant dark:text-zinc-500">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(order.subtotal)}</span>
              </div>
            ) : null}
            {order.discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
                <span className="tabular-nums">-{formatCurrency(order.discount)}</span>
              </div>
            )}
            {order.tax > 0 && (
              <div className="flex justify-between text-xs text-on-surface-variant dark:text-zinc-500">
                <span>GST{order.taxRate ? ` (${Math.round(order.taxRate * 100)}%)` : ''}</span>
                <span className="tabular-nums">{formatCurrency(order.tax)}</span>
              </div>
            )}
          </div>
        ) : null}
        <div className="flex justify-between pt-2 mt-1 border-t border-zinc-200 dark:border-zinc-700">
          <span className="font-bold text-on-surface dark:text-zinc-200 text-sm">Total</span>
          <span className="font-black text-primary dark:text-orange-400 tabular-nums">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {order.payment_status && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                order.payment_status === 'Paid'
                  ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : order.payment_status === 'Failed'
                  ? 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400'
                  : 'bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {order.payment_status === 'Paid'
                  ? 'check_circle'
                  : order.payment_status === 'Failed'
                  ? 'error'
                  : 'schedule'}
              </span>
              {order.payment_status}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${config.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {order.status}
          </span>
        </div>
        {isPending && (
          <button
            type="button"
            onClick={() => onStatusChange(order._id, 'Preparing')}
            className="bg-gradient-to-r from-amber-500 to-amber-400 text-white px-4 py-2 rounded-lg font-bold shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-transform text-xs sm:text-sm"
          >
            Start Preparing
          </button>
        )}
        {isPreparing && (
          <button
            type="button"
            onClick={() => onStatusChange(order._id, 'Completed')}
            className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-4 py-2 rounded-lg font-bold shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-transform text-xs sm:text-sm"
          >
            Mark Completed
          </button>
        )}
      </div>
    </div>
  );
}
