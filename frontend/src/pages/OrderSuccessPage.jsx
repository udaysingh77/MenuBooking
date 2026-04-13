import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopAppBar from '../components/TopAppBar.jsx';
import BottomNavBar from '../components/BottomNavBar.jsx';

export default function OrderSuccessPage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  useEffect(() => {
    if (!state?.orderId) {
      navigate('/menu', { replace: true });
    }
  }, [state, navigate]);

  if (!state?.orderId) return null;

  const shortId = `#ORD-${state.orderId.slice(-4).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-surface dark:bg-zinc-950 transition-colors">
      <TopAppBar tableNumber={state.tableNumber || '—'} />
      <main className="pt-20 pb-32 px-4 sm:px-6 max-w-3xl mx-auto">
        <section className="mb-12 sm:mb-20">
          <div className="bg-surface-container-lowest dark:bg-zinc-900 rounded-xl p-6 sm:p-10 md:p-16 text-center shadow-[0_20px_50px_rgba(172,44,0,0.05)] dark:shadow-none border border-transparent dark:border-zinc-800 overflow-hidden relative transition-colors">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 dark:bg-orange-500/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="w-16 h-16 sm:w-24 sm:h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined filled text-white text-3xl sm:text-5xl">
                  check_circle
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-headline text-on-surface dark:text-white mb-3 sm:mb-4 tracking-tight">
                Order Placed!
              </h1>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
                <div className="bg-surface-container-low dark:bg-zinc-800 px-5 py-2 rounded-xl">
                  <span className="text-on-surface-variant dark:text-zinc-500 text-[10px] sm:text-xs uppercase tracking-widest font-bold block mb-0.5">
                    Order ID
                  </span>
                  <span className="text-primary dark:text-orange-400 font-bold text-sm sm:text-base">{shortId}</span>
                </div>
                <div className="bg-surface-container-low dark:bg-zinc-800 px-5 py-2 rounded-xl">
                  <span className="text-on-surface-variant dark:text-zinc-500 text-[10px] sm:text-xs uppercase tracking-widest font-bold block mb-0.5">
                    Table Number
                  </span>
                  <span className="text-primary dark:text-orange-400 font-bold text-sm sm:text-base">
                    Table {state.tableNumber}
                  </span>
                </div>
                {state.paymentStatus && (
                  <div className="bg-emerald-50 dark:bg-emerald-500/10 px-5 py-2 rounded-xl">
                    <span className="text-on-surface-variant dark:text-zinc-500 text-[10px] sm:text-xs uppercase tracking-widest font-bold block mb-0.5">
                      Payment
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm sm:text-base flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">check_circle</span>
                      {state.paymentStatus}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-on-surface-variant dark:text-zinc-500 max-w-md mx-auto text-sm sm:text-lg mb-8 sm:mb-12">
                Your food is being prepared and will be served shortly.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => navigate('/my-orders')}
                  className="border-2 border-primary/20 dark:border-orange-500/20 text-primary dark:text-orange-400 px-8 sm:px-10 py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-lg hover:bg-primary/5 dark:hover:bg-orange-500/10 active:scale-95 transition-all"
                >
                  Track Order
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-8 sm:px-10 py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-lg shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-transform"
                >
                  Order More
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <BottomNavBar />
    </div>
  );
}
