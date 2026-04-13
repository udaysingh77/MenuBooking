import { useEffect, useState, useCallback } from 'react';
import AdminTopBar from '../components/AdminTopBar.jsx';
import AdminNavBar from '../components/AdminNavBar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../api/client.js';
import formatCurrency from '../utils/formatCurrency.js';

const emptyDraft = {
  name: '',
  description: '',
  price: '',
  image: '',
  category: 'Mains',
  ingredients: '',
  isFeatured: false,
  isAvailable: true,
};

const CATEGORIES = ['Starters', 'Mains', 'Desserts', 'Drinks'];

export default function AdminMenuPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setError('');
      const data = await getProducts();
      setProducts(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openNew = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditingId(product._id);
    setDraft({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      image: product.image || '',
      category: product.category || 'Mains',
      ingredients: (product.ingredients || []).join(', '),
      isFeatured: !!product.isFeatured,
      isAvailable: product.isAvailable !== false,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setDraft(emptyDraft);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        description: draft.description.trim(),
        price: Number(draft.price),
        image: draft.image.trim(),
        category: draft.category,
        ingredients: draft.ingredients
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        isFeatured: draft.isFeatured,
        isAvailable: draft.isAvailable,
      };
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      await fetchProducts();
      closeForm();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailable = async (product) => {
    try {
      setError('');
      const updated = await updateProduct(product._id, {
        isAvailable: !product.isAvailable,
      });
      setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update availability.');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      setError('');
      await deleteProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete product.');
    }
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <AdminTopBar />
      <main className="pt-20 pb-28 px-4 sm:px-6 max-w-4xl mx-auto">
        {/* Header */}
        <section className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black font-headline text-on-surface dark:text-white tracking-tight">
              Menu
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant dark:text-zinc-500 mt-0.5">
              {products.length} item{products.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-on-primary px-4 py-2.5 rounded-lg font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            Add Item
          </button>
        </section>

        {error && (
          <div className="mb-4">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading menu" />
        ) : products.length === 0 ? (
          <EmptyState
            icon="restaurant_menu"
            title="No menu items yet"
            description="Click 'Add Item' to create your first dish."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {products.map((product) => {
              const unavailable = product.isAvailable === false;
              return (
                <div
                  key={product._id}
                  className={`bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-3 sm:p-4 border border-zinc-200 dark:border-zinc-800 flex gap-3 sm:gap-4 items-center transition-colors ${
                    unavailable ? 'opacity-60' : ''
                  }`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover shrink-0 ${
                      unavailable ? 'grayscale' : ''
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <h3 className="font-headline font-black text-sm sm:text-base text-on-surface dark:text-white truncate">
                        {product.name}
                      </h3>
                      {product.isFeatured && (
                        <span className="text-[9px] uppercase font-bold tracking-widest bg-orange-100 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400 px-1.5 py-0.5 rounded">
                          Featured
                        </span>
                      )}
                      {product.category && (
                        <span className="text-[9px] uppercase font-bold tracking-widest bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded">
                          {product.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant dark:text-zinc-500 line-clamp-1 mb-1">
                      {product.description}
                    </p>
                    <span className="font-black text-primary dark:text-orange-400 text-sm sm:text-base tabular-nums">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailable(product)}
                      className={`px-2.5 py-1 rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors ${
                        unavailable
                          ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 hover:text-emerald-700 dark:hover:text-emerald-400'
                          : 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-500 dark:hover:text-zinc-400'
                      }`}
                    >
                      {unavailable ? 'Sold out' : 'Available'}
                    </button>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="flex-1 p-1.5 rounded-md bg-surface-container-low dark:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 hover:text-orange-600 dark:hover:text-orange-400 active:scale-95 transition"
                        aria-label="Edit"
                      >
                        <span className="material-symbols-outlined text-base">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="flex-1 p-1.5 rounded-md bg-surface-container-low dark:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 active:scale-95 transition"
                        aria-label="Delete"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <AdminNavBar />

      {/* Form modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={closeForm}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-lg bg-surface-container-lowest dark:bg-zinc-900 rounded-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-zinc-200 dark:border-zinc-800"
          >
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between mb-5">
                <h2 className="text-xl sm:text-2xl font-black font-headline text-on-surface dark:text-white tracking-tight">
                  {editingId ? 'Edit Item' : 'New Item'}
                </h2>
                <button
                  type="button"
                  onClick={closeForm}
                  className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-on-surface-variant dark:text-zinc-400 hover:text-on-surface dark:hover:text-zinc-200 active:scale-90 transition"
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <Field label="Name">
                  <input
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="form-input"
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    required
                    rows={3}
                    value={draft.description}
                    onChange={(e) =>
                      setDraft({ ...draft, description: e.target.value })
                    }
                    className="form-input resize-none"
                  />
                </Field>

                <div className="flex gap-3">
                  <Field label="Price (₹)" className="flex-1">
                    <input
                      type="number"
                      required
                      min="0"
                      step="1"
                      value={draft.price}
                      onChange={(e) =>
                        setDraft({ ...draft, price: e.target.value })
                      }
                      className="form-input"
                    />
                  </Field>
                  <Field label="Category" className="flex-1">
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({ ...draft, category: e.target.value })
                      }
                      className="form-input"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Image URL">
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    className="form-input"
                  />
                </Field>

                <Field label="Ingredients (comma separated)">
                  <input
                    type="text"
                    placeholder="Tomatoes, Basil, Olive Oil"
                    value={draft.ingredients}
                    onChange={(e) =>
                      setDraft({ ...draft, ingredients: e.target.value })
                    }
                    className="form-input"
                  />
                </Field>

                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isFeatured}
                      onChange={(e) =>
                        setDraft({ ...draft, isFeatured: e.target.checked })
                      }
                      className="w-4 h-4 accent-orange-600"
                    />
                    <span className="text-sm font-semibold text-on-surface dark:text-zinc-200">
                      Featured
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isAvailable}
                      onChange={(e) =>
                        setDraft({ ...draft, isAvailable: e.target.checked })
                      }
                      className="w-4 h-4 accent-orange-600"
                    />
                    <span className="text-sm font-semibold text-on-surface dark:text-zinc-200">
                      Available
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 py-3 rounded-lg font-bold text-sm bg-surface-container-low dark:bg-zinc-800 text-on-surface-variant dark:text-zinc-300 hover:text-on-surface dark:hover:text-zinc-100 active:scale-95 transition border border-zinc-200 dark:border-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-lg font-bold text-sm bg-gradient-to-r from-primary to-primary-container text-on-primary shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Item'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant dark:text-zinc-500">
        {label}
      </span>
      {children}
    </label>
  );
}
