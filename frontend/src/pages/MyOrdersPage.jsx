import { useEffect, useState, useCallback } from 'react';
import TopAppBar from '../components/TopAppBar.jsx';
import BottomNavBar from '../components/BottomNavBar.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { useCart } from '../context/CartContext.jsx';
import { trackOrders } from '../api/client.js';
import { getOrderIds } from '../utils/orderStore.js';
import formatCurrency from '../utils/formatCurrency.js';

const statusSteps = ['Pending', 'Preparing', 'Completed'];

function StatusTracker({ status }) {
  const currentIdx = statusSteps.indexOf(status);

  return (
    <div className="flex items-center gap-1 w-full">
      {statusSteps.map((step, idx) => {
        const done = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <div key={step} className="flex-1 flex flex-col items-center gap-1">
            <div
              className={`w-full h-1.5 rounded-full transition-colors ${
                done
                  ? idx === 0
                    ? 'bg-orange-500'
                    : idx === 1
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                  : 'bg-zinc-200 dark:bg-zinc-700'
              }`}
            />
            <span
              className={`text-[10px] font-bold ${
                isCurrent
                  ? 'text-on-surface dark:text-zinc-100'
                  : done
                  ? 'text-on-surface-variant dark:text-zinc-400'
                  : 'text-zinc-300 dark:text-zinc-600'
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function MyOrdersPage() {
  const { tableNumber } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    const ids = getOrderIds();
    if (ids.length === 0) {
      setOrders([]);
      setLoading(false);
      return;
    }
    try {
      setError('');
      const data = await trackOrders(ids);
      setOrders(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Poll every 15 seconds for real-time updates
  useEffect(() => {
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const activeOrders = orders.filter((o) => o.status !== 'Completed');
  const completedOrders = orders.filter((o) => o.status === 'Completed');

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <TopAppBar tableNumber={tableNumber || '—'} />
      <main className="pt-20 pb-32 px-4 sm:px-6 max-w-3xl mx-auto">
        <section className="mb-6 pl-1">
          <span className="text-primary dark:text-orange-400 font-bold uppercase tracking-widest text-[10px] sm:text-xs block mb-1">
            Track
          </span>
          <h1 className="text-2xl sm:text-4xl font-black font-headline text-on-surface dark:text-white tracking-tight">
            My Orders
          </h1>
        </section>

        {error && (
          <div className="mb-4">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading your orders" />
        ) : orders.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No orders yet"
            description="Your placed orders will appear here so you can track their status."
          />
        ) : (
          <>
            {/* Active Orders */}
            {activeOrders.length > 0 && (
              <section className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                  <h2 className="font-headline font-bold text-sm text-on-surface-variant dark:text-zinc-400 uppercase tracking-widest">
                    Active Orders
                  </h2>
                </div>
                <div className="flex flex-col gap-4">
                  {activeOrders.map((order) => (
                    <OrderTrackCard key={order._id} order={order} />
                  ))}
                </div>
              </section>
            )}

            {/* Completed Orders */}
            {completedOrders.length > 0 && (
              <section>
                <h2 className="font-headline font-bold text-sm text-on-surface-variant dark:text-zinc-500 uppercase tracking-widest mb-3">
                  Completed
                </h2>
                <div className="flex flex-col gap-3">
                  {completedOrders.map((order) => (
                    <OrderTrackCard key={order._id} order={order} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
      <BottomNavBar />
    </div>
  );
}

function OrderTrackCard({ order }) {
  const shortId = `#ORD-${order._id.slice(-4).toUpperCase()}`;
  const created = new Date(order.createdAt);
  const timeLabel = created.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const isCompleted = order.status === 'Completed';

  return (
    <div
      className={`bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-4 sm:p-5 shadow-sm dark:shadow-none border border-transparent dark:border-zinc-800 transition-colors ${
        isCompleted ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="font-headline font-black text-primary dark:text-orange-400 text-base">
            {shortId}
          </div>
          <div className="text-xs text-on-surface-variant dark:text-zinc-500 mt-0.5">
            {timeLabel} · Table {order.tableNumber}
          </div>
        </div>
        {order.payment_status === 'Paid' && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
            <span className="material-symbols-outlined text-xs">check_circle</span>
            Paid
          </span>
        )}
      </div>

      {/* Status tracker */}
      <div className="mb-3">
        <StatusTracker status={order.status} />
      </div>

      {/* Items */}
      <div className="bg-surface-container-low dark:bg-zinc-800/50 rounded-lg p-3">
        {order.items.map((it, idx) => (
          <div
            key={`${it.productId || it.name}-${idx}`}
            className="flex justify-between text-sm py-0.5"
          >
            <span className="text-on-surface dark:text-zinc-300">
              {it.name} <span className="text-on-surface-variant dark:text-zinc-500">x{it.quantity}</span>
            </span>
            <span className="tabular-nums text-on-surface-variant dark:text-zinc-400">
              {formatCurrency(it.price * it.quantity)}
            </span>
          </div>
        ))}
        {(order.subtotal || order.tax) && (
          <div className="pt-2 mt-1 border-t border-zinc-200 dark:border-zinc-700 space-y-0.5">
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
        )}
        <div className="flex justify-between pt-2 mt-1 border-t border-zinc-200 dark:border-zinc-700">
          <span className="font-bold text-sm text-on-surface dark:text-zinc-200">Total</span>
          <span className="font-black text-primary dark:text-orange-400 tabular-nums">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>
    </div>
  );
}
