import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

const tabs = [
  { to: '/menu', icon: 'menu_book', label: 'Menu' },
  { to: '/search', icon: 'search', label: 'Search' },
  { to: '/my-orders', icon: 'receipt_long', label: 'Orders' },
  { to: '/cart', icon: 'shopping_bag', label: 'Cart' },
];

export default function BottomNavBar() {
  const { totalItems } = useCart();

  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl rounded-t-xl z-50 shadow-[0_-4px_40px_rgba(172,44,0,0.08)] dark:shadow-[0_-4px_40px_rgba(0,0,0,0.3)] transition-colors">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === '/menu'}
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center px-4 sm:px-5 py-2 active:scale-90 transition-transform ${
              isActive
                ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400 rounded-full'
                : 'text-zinc-400 dark:text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`material-symbols-outlined text-xl ${
                  isActive ? 'filled' : ''
                }`}
              >
                {tab.icon}
              </span>
              <span className="font-body text-[10px] uppercase tracking-widest font-semibold mt-0.5">
                {tab.label}
              </span>
              {tab.to === '/cart' && totalItems > 0 && (
                <span className="absolute top-1 right-1 sm:right-2 w-2 h-2 rounded-full bg-primary dark:bg-orange-500" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
