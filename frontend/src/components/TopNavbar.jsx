import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Sprout, 
  ShoppingBag, 
  Building2, 
  Calendar,
  ShoppingCart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { NotificationPopover } from './NotificationPopover';

export const TopNavbar = ({ role }) => {
  const { t } = useAuth();
  const { totalItemsCount, grandTotal } = useCart();

  const roleConfigs = {
    farmer: {
      title: t('farmerPortal', 'Farmer Portal'),
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: Sprout,
      subtext: t('farmerTopSubtext', 'Direct Farm-to-Market Network')
    },
    consumer: {
      title: t('consumerMarket', 'Consumer Market'),
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: ShoppingBag,
      subtext: t('consumerTopSubtext', 'Direct Farm Produce & Fair Pricing')
    },
    exporter: {
      title: t('exporterTrade', 'Exporter Trade'),
      color: 'bg-amber-100 text-amber-800 border-amber-200',
      icon: Building2,
      subtext: t('exporterTopSubtext', 'Institutional B2B Procurement')
    }
  };

  const currentRole = roleConfigs[role] || roleConfigs.farmer;
  const RoleIcon = currentRole.icon;

  // Today's formatted date
  const todayFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  return (
    <header className="hidden lg:flex sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-6 sm:px-8 h-16 items-center justify-between shadow-2xs">
      {/* Left Context & Portal Info */}
      <div className="flex items-center gap-3">
        <div className={`px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${currentRole.color}`}>
          <RoleIcon className="w-3.5 h-3.5" />
          <span>{currentRole.title}</span>
        </div>

        <div className="hidden xl:flex items-center gap-2 text-xs text-gray-500 font-medium border-l border-gray-200 pl-3">
          <Calendar className="w-3.5 h-3.5 text-gray-400" />
          <span>{todayFormatted}</span>
        </div>
      </div>

      {/* Right Actions: Notifications Bell & Cart (Consumer) */}
      <div className="flex items-center gap-3">
        {role === 'consumer' && (
          <NavLink
            to="/consumer/cart"
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shadow-2xs ${
                isActive 
                  ? 'bg-green-100 text-green-800 border-green-300' 
                  : 'bg-green-50/80 hover:bg-green-100 text-green-700 border-green-200'
              }`
            }
            title="My Cart & Delivery Breakdown"
          >
            <div className="relative">
              <ShoppingCart className="w-4 h-4 text-green-700" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-green-600 text-white font-black text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {totalItemsCount}
                </span>
              )}
            </div>
            <span className="font-bold">Cart</span>
            {grandTotal > 0 && (
              <span className="text-gray-500 font-normal border-l border-green-200 pl-1.5 ml-0.5">
                ₹{grandTotal.toLocaleString('en-IN')}
              </span>
            )}
          </NavLink>
        )}

        {/* Global Notifications Bell Popover */}
        <NotificationPopover role={role} />
      </div>
    </header>
  );
};
