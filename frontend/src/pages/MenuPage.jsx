import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TopAppBar from '../components/TopAppBar.jsx';
import BottomNavBar from '../components/BottomNavBar.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import StickyCartBar from '../components/StickyCartBar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { useCart } from '../context/CartContext.jsx';
import { getProducts } from '../api/client.js';

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const { tableNumber, setTableNumber } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const fromQuery = searchParams.get('table');
    if (fromQuery) setTableNumber(fromQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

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

  // Distinct categories from the data, in a stable order.
  const CATEGORY_ORDER = ['Starters', 'Mains', 'Desserts', 'Drinks'];
  const categories = [
    'All',
    ...CATEGORY_ORDER.filter((c) => products.some((p) => p.category === c)),
    ...[...new Set(products.map((p) => p.category).filter(Boolean))]
      .filter((c) => !CATEGORY_ORDER.includes(c)),
  ];


  const visibleProducts =
    activeCategory === 'All'
      ? products
      : products.filter((p) => p.category === activeCategory);


  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <TopAppBar tableNumber={tableNumber || '—'} />
      <main className="pt-20 pb-32 px-4 sm:px-6 max-w-6xl mx-auto">
        <section className="mb-6 sm:mb-8 pl-1">
          <span className="text-primary dark:text-orange-400 font-bold uppercase tracking-widest text-[10px] sm:text-xs block mb-1">
            Tonight's Selection
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-headline text-on-surface dark:text-white tracking-tight leading-[1.1]">
            Signature
            <br />
            Mains & Plates
          </h1>
        </section>

        {error && (
          <div className="mb-4">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {!loading && categories.length > 1 && (
          <div className="flex gap-2 mb-6 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-primary dark:bg-orange-500 text-on-primary shadow-lg shadow-primary/20'
                      : 'bg-surface-container-low dark:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 hover:text-on-surface dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Preparing the menu" />
        ) : (
          <>
            {visibleProducts.length === 0 ? (
              <div className="text-center py-16 text-on-surface-variant dark:text-zinc-500">
                No dishes in this category yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                {visibleProducts.map((product) => (
                  <ProductCard key={product._id} product={product} onSelect={setSelectedProduct} />
                ))}
              </div>
            )}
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
