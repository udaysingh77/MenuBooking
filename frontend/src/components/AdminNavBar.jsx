import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/admin/orders', icon: 'receipt_long', label: 'Orders' },
  { to: '/admin/menu', icon: 'restaurant_menu', label: 'Menu' },
  { to: '/admin/qr', icon: 'qr_code_2', label: 'QR Codes' },
];

export default function AdminNavBar() {
  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-white/80 dark:bg-zinc-900/90 backdrop-blur-2xl rounded-t-xl z-50 shadow-[0_-4px_40px_rgba(172,44,0,0.08)] dark:shadow-[0_-4px_40px_rgba(0,0,0,0.2)] transition-colors">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center px-5 py-2 active:scale-90 transition-transform ${
              isActive
                ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400 rounded-full'
                : 'text-zinc-400 dark:text-zinc-400 hover:text-orange-600 dark:hover:text-orange-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`material-symbols-outlined ${
                  isActive ? 'filled' : ''
                }`}
              >
                {tab.icon}
              </span>
              <span className="font-body text-[10px] uppercase tracking-widest font-semibold mt-1">
                {tab.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
