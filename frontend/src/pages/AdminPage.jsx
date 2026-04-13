import { useEffect, useState, useCallback, useMemo } from 'react';
import AdminTopBar from '../components/AdminTopBar.jsx';
import AdminNavBar from '../components/AdminNavBar.jsx';
import OrderCard from '../components/OrderCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { getOrders, updateOrderStatus } from '../api/client.js';

const TABS = ['Pending', 'Preparing', 'Completed'];

export default function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('Pending');
  const [filterTable, setFilterTable] = useState('');
  const [groupByTable, setGroupByTable] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setError('');
      const data = await getOrders();
      setOrders(data);
    } catch (e) {
      setError(
        e.response?.data?.error ||
          'Could not load orders. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setError('');
      const updated = await updateOrderStatus(id, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
    } catch (e) {
      setError(
        e.response?.data?.error || 'Could not update order. Please try again.'
      );
    }
  };

  const tableNumbers = useMemo(() => {
    const tables = [...new Set(orders.map((o) => o.tableNumber))];
    return tables.sort((a, b) => Number(a) - Number(b));
  }, [orders]);

  const filtered = useMemo(() => {
    let result = orders.filter((o) => o.status === activeTab);
    if (filterTable) {
      result = result.filter((o) => o.tableNumber === filterTable);
    }
    return result;
  }, [orders, activeTab, filterTable]);

  const grouped = useMemo(() => {
    if (!groupByTable) return null;
    const groups = {};
    filtered.forEach((o) => {
      if (!groups[o.tableNumber]) groups[o.tableNumber] = [];
      groups[o.tableNumber].push(o);
    });
    return Object.entries(groups).sort(([a], [b]) => Number(a) - Number(b));
  }, [filtered, groupByTable]);

  const counts = useMemo(() => ({
    Pending: orders.filter((o) => o.status === 'Pending').length,
    Preparing: orders.filter((o) => o.status === 'Preparing').length,
    Completed: orders.filter((o) => o.status === 'Completed').length,
  }), [orders]);

  const renderOrders = (orderList) => (
    <div className="flex flex-col gap-4">
      {orderList.map((order) => (
        <OrderCard
          key={order._id}
          order={order}
          onStatusChange={handleStatusChange}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <AdminTopBar />
      <main className="pt-20 pb-28 px-4 sm:px-6 max-w-4xl mx-auto">
        {/* Header */}
        <section className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black font-headline text-on-surface dark:text-white tracking-tight">
              Orders
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              Live
            </div>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                fetchOrders();
              }}
              className="flex items-center gap-2 bg-surface-container-low dark:bg-zinc-800 px-3 py-2 rounded-lg text-sm font-semibold text-on-surface-variant dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 active:scale-95 transition-all border border-zinc-200 dark:border-zinc-700"
            >
              <span className="material-symbols-outlined text-lg">refresh</span>
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </section>

        {/* Status Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
                  isActive
                    ? tab === 'Preparing'
                      ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                      : tab === 'Completed'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                      : 'bg-orange-600 text-white shadow-lg shadow-orange-600/20'
                    : 'bg-surface-container-low dark:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 hover:text-on-surface dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {tab}
                <span
                  className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 rounded-full text-xs font-black px-1 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-zinc-200 dark:bg-zinc-700 text-on-surface-variant dark:text-zinc-400'
                  }`}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <select
            value={filterTable}
            onChange={(e) => setFilterTable(e.target.value)}
            className="bg-surface-container-lowest dark:bg-zinc-800 text-on-surface dark:text-zinc-200 text-sm font-semibold px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-orange-500/30 border border-zinc-200 dark:border-zinc-700"
          >
            <option value="">All Tables</option>
            {tableNumbers.map((t) => (
              <option key={t} value={t}>
                Table {t}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setGroupByTable(!groupByTable)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all border ${
              groupByTable
                ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30'
                : 'bg-surface-container-low dark:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 hover:text-on-surface dark:hover:text-zinc-200 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <span className="material-symbols-outlined text-lg">
              table_restaurant
            </span>
            <span className="hidden sm:inline">Group by Table</span>
          </button>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading orders" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={
              activeTab === 'Pending'
                ? 'fact_check'
                : activeTab === 'Preparing'
                ? 'skillet'
                : 'receipt_long'
            }
            title={`No ${activeTab.toLowerCase()} orders`}
            description={
              activeTab === 'Pending'
                ? 'All caught up! New orders will appear here.'
                : activeTab === 'Preparing'
                ? 'No orders being prepared right now.'
                : 'Completed orders will show up here.'
            }
          />
        ) : groupByTable && grouped ? (
          <div className="flex flex-col gap-6">
            {grouped.map(([table, tableOrders]) => (
              <div key={table}>
                <div className="flex items-center gap-2 mb-3 pl-1">
                  <span className="material-symbols-outlined text-orange-700 dark:text-orange-400">
                    table_restaurant
                  </span>
                  <h2 className="font-headline font-black text-lg text-on-surface dark:text-white">
                    Table {table}
                  </h2>
                  <span className="text-xs font-bold text-on-surface-variant dark:text-zinc-400 bg-zinc-200 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                    {tableOrders.length}
                  </span>
                </div>
                {renderOrders(tableOrders)}
              </div>
            ))}
          </div>
        ) : (
          renderOrders(filtered)
        )}
      </main>
      <AdminNavBar />
    </div>
  );
}
