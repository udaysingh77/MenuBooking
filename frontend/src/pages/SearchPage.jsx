import { useEffect, useState, useMemo } from 'react';
import TopAppBar from '../components/TopAppBar.jsx';
import BottomNavBar from '../components/BottomNavBar.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import StickyCartBar from '../components/StickyCartBar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCart } from '../context/CartContext.jsx';
import { getProducts } from '../api/client.js';

export default function SearchPage() {
  const { tableNumber } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getProducts();
        if (!cancelled) setProducts(data);
      } catch (e) {
        if (!cancelled)
          setError(
            e.response?.data?.error ||
              'Could not load the menu. Is the backend running?'
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  const showResults = query.trim().length > 0;

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <TopAppBar tableNumber={tableNumber || '—'} />
      <main className="pt-20 pb-32 px-4 sm:px-6 max-w-4xl mx-auto">
        <section className="mb-6 pl-1">
          <span className="text-primary dark:text-orange-400 font-bold uppercase tracking-widest text-[10px] sm:text-xs block mb-1">
            Discover
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-headline text-on-surface dark:text-white tracking-tight">
            Search Menu
          </h1>
        </section>

        <div className="relative mb-6">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant dark:text-zinc-500">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for dishes..."
            className="w-full pl-12 pr-4 py-3 sm:py-4 rounded-xl bg-surface-container-lowest dark:bg-zinc-900 text-on-surface dark:text-zinc-200 placeholder:text-on-surface-variant/50 dark:placeholder:text-zinc-600 font-body text-sm sm:text-base outline-none focus:ring-2 focus:ring-primary/30 dark:focus:ring-orange-500/30 shadow-sm dark:shadow-none border border-transparent dark:border-zinc-800 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant dark:text-zinc-500 hover:text-on-surface dark:hover:text-zinc-300"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading dishes" />
        ) : !showResults ? (
          <EmptyState
            icon="search"
            title="What are you craving?"
            description="Type a dish name or ingredient to search the menu."
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="search_off"
            title="No dishes found"
            description={`Nothing matched "${query}". Try a different search.`}
          />
        ) : (
          <>
            <p className="text-on-surface-variant dark:text-zinc-500 text-sm mb-6 pl-2">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "
              {query}"
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {filtered.map((product) => (
                <ProductCard key={product._id} product={product} onSelect={setSelectedProduct} />
              ))}
            </div>
          </>
        )}
      </main>
      <StickyCartBar />
      <BottomNavBar />
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
