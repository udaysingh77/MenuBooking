import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopAppBar from '../components/TopAppBar.jsx';
import BottomNavBar from '../components/BottomNavBar.jsx';
import CartItemRow from '../components/CartItemRow.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { useCart } from '../context/CartContext.jsx';
import useRazorpay from '../hooks/useRazorpay.js';
import { validateCoupon, useCoupon } from '../api/client.js';
import { saveOrderId } from '../utils/orderStore.js';
import formatCurrency from '../utils/formatCurrency.js';

// Display-only tax rate. The server is authoritative on the real charge
// (set via TAX_RATE in the backend .env). Keep these in sync.
const TAX_RATE = 0.05;

export default function CartPage() {
  const navigate = useNavigate();
  const { items, tableNumber, totalItems, totalPrice, clearCart } = useCart();
  const { openPayment, loading: paymentLoading, setLoading: setPaymentLoading } = useRazorpay();
  const [error, setError] = useState('');

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount, discountType, discountValue }
  const [couponError, setCouponError] = useState('');

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const taxable = Math.max(0, totalPrice - discount);
  const tax = Math.round(taxable * TAX_RATE);
  const finalAmount = taxable + tax;
  const submitting = paymentLoading;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    setCouponLoading(true);
    try {
      const result = await validateCoupon(couponCode.trim(), totalPrice);
      setAppliedCoupon({
        code: result.code,
        discount: result.discount,
        discountType: result.discountType,
        discountValue: result.discountValue,
      });
    } catch (e) {
      setCouponError(e.response?.data?.error || 'Invalid coupon code');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const placeOrder = async () => {
    setError('');
    if (!tableNumber) {
      setError('No table number set. Please rescan the QR code at your table.');
      return;
    }
    if (items.length === 0) return;
    if (finalAmount <= 0) {
      setError('Order total must be greater than zero.');
      return;
    }

    openPayment({
      items,
      tableNumber: String(tableNumber),
      couponCode: appliedCoupon?.code || null,
      onSuccess: async (order) => {
        setPaymentLoading(false);
        // Increment coupon usage
        if (appliedCoupon?.code) {
          try { await useCoupon(appliedCoupon.code); } catch { /* ignore */ }
        }
        saveOrderId(order._id);
        clearCart();
        navigate('/order-success', {
          state: {
            orderId: order._id,
            tableNumber: order.tableNumber,
            paymentStatus: 'Paid',
          },
          replace: true,
        });
      },
      onFailure: (msg) => {
        setError(msg || 'Payment failed. Please try again.');
      },
    });
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <TopAppBar tableNumber={tableNumber || '—'} />
      <main className="pt-20 pb-32 px-4 sm:px-6 max-w-3xl mx-auto">
        <section className="mb-6 pl-1">
          <span className="text-primary dark:text-orange-400 font-bold uppercase tracking-widest text-[10px] sm:text-xs block mb-1">
            Review
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-headline text-on-surface dark:text-white tracking-tight">
            Your Cart
          </h1>
        </section>

        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {items.length === 0 ? (
          <EmptyState
            icon="restaurant"
            title="Your cart is lonely"
            description="Add something delicious from the menu to keep it company."
            ctaLabel="Explore Menu"
            onCta={() => navigate('/menu')}
            variant="cart"
          />
        ) : (
          <>
            <div className="flex flex-col gap-4 mb-6">
              {items.map((item) => (
                <CartItemRow key={item._id} item={item} />
              ))}
            </div>

            {/* Coupon Section */}
            <div className="bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-4 sm:p-5 mb-4 border border-transparent dark:border-zinc-800 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary dark:text-orange-400 text-lg">
                  confirmation_number
                </span>
                <span className="font-bold text-sm text-on-surface dark:text-zinc-200">
                  Coupon Code
                </span>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-500/10 rounded-lg px-4 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-base">check_circle</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                        {appliedCoupon.code}
                      </span>
                    </div>
                    <span className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5 block">
                      {appliedCoupon.discountType === 'percentage'
                        ? `${appliedCoupon.discountValue}% off`
                        : `${formatCurrency(appliedCoupon.discountValue)} off`}
                      {' — '}You save {formatCurrency(discount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs font-bold text-red-500 hover:text-red-600 dark:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        setCouponError('');
                      }}
                      placeholder="Enter coupon code"
                      className="flex-1 px-3 py-2.5 rounded-lg bg-surface-container-low dark:bg-zinc-800 text-on-surface dark:text-zinc-200 placeholder:text-on-surface-variant/50 dark:placeholder:text-zinc-600 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/30 dark:focus:ring-orange-500/30 border border-transparent dark:border-zinc-700 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="px-4 py-2.5 rounded-lg bg-primary dark:bg-orange-600 text-on-primary text-sm font-bold hover:scale-105 active:scale-95 transition-transform disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-red-500 dark:text-red-400 mt-2 font-semibold">{couponError}</p>
                  )}
                </>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-4 sm:p-6 mb-6 border border-transparent dark:border-zinc-800 transition-colors">
              <div className="flex justify-between text-on-surface-variant dark:text-zinc-400 mb-2 text-sm">
                <span>Items</span>
                <span className="tabular-nums">{totalItems}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant dark:text-zinc-400 mb-2 text-sm">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(totalPrice)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 mb-2 text-sm font-semibold">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span className="tabular-nums">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-on-surface-variant dark:text-zinc-400 mb-2 text-sm">
                <span>GST ({Math.round(TAX_RATE * 100)}%)</span>
                <span className="tabular-nums">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-zinc-200 dark:border-zinc-700 mt-2">
                <span className="font-headline font-black text-xl text-on-surface dark:text-white">
                  Total
                </span>
                <span className="font-headline font-black text-3xl text-primary dark:text-orange-400 tabular-nums">
                  {formatCurrency(finalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={placeOrder}
              disabled={submitting || finalAmount <= 0}
              className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 sm:py-5 rounded-xl font-bold text-base sm:text-lg shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
              title={finalAmount <= 0 ? 'Order total must be greater than zero' : ''}
            >
              {submitting ? 'Processing Payment...' : `Pay ${formatCurrency(finalAmount)}`}
            </button>
          </>
        )}
      </main>
      <BottomNavBar />
    </div>
  );
}
