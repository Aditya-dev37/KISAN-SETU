import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  LayoutDashboard, 
  IndianRupee, 
  Store, 
  Truck, 
  Bell, 
  ShoppingBag, 
  FilePlus, 
  TrendingUp, 
  LineChart, 
  LogOut, 
  Menu, 
  X, 
  CheckCircle2, 
  ChevronRight,
  ShieldCheck,
  Building2,
  UserCheck,
  User,
  Headphones,
  Sparkles,
  ShoppingCart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { NotificationPopover } from './NotificationPopover';
import { MyDetailsModal } from './MyDetailsModal';
import { HelpSupportModal } from './HelpSupportModal';

export const Sidebar = ({ role }) => {
  const { user, logout, language, setLanguage, t } = useAuth();
  const { totalItemsCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const languagesList = [
    { name: 'English', native: 'English' },
    { name: 'Hindi', native: 'हिंदी' },
    { name: 'Marathi', native: 'मराठी' },
    { name: 'Tamil', native: 'தமிழ்' },
    { name: 'Telugu', native: 'తెలుగు' },
    { name: 'Punjabi', native: 'ਪੰਜਾਬੀ' }
  ];

  // Navigation Links configuration per role with dynamic translations
  const roleNavItems = {
    farmer: [
      { name: t('navDashboard', 'Dashboard'), path: '/farmer/dashboard', icon: LayoutDashboard },
      { name: t('navSmartSell', 'Smart Sell (AI)'), path: '/farmer/smart-sell', icon: Sparkles },
      { name: t('navMsp', 'MSP Prices'), path: '/farmer/msp-prices', icon: IndianRupee },
      { name: t('navMandi', 'Mandi Prices'), path: '/farmer/mandi-prices', icon: TrendingUp },
      { name: t('navPriceIntelligence', 'Price Intelligence'), path: '/farmer/price-intelligence', icon: LineChart },
      { name: t('navMyStore', 'My Store'), path: '/farmer/store', icon: Store },
      { name: t('navBulkDemand', 'Bulk Demand'), path: '/farmer/bulk-demand', icon: Truck },
    ],
    consumer: [
      { name: t('navMarketplace', 'Marketplace'), path: '/consumer/marketplace', icon: Store },
      { name: t('navCart', 'My Cart'), path: '/consumer/cart', icon: ShoppingCart, badge: totalItemsCount },
      { name: t('navMyOrders', 'My Orders'), path: '/consumer/orders', icon: ShoppingBag },
    ],
    exporter: [
      { name: t('navPostDemand', 'Post Demand'), path: '/exporter/post-demand', icon: FilePlus },
      { name: t('navMyOrders', 'My Orders'), path: '/exporter/orders', icon: ShoppingBag },
    ]
  };

  const navItems = roleNavItems[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabels = {
    farmer: { title: t('farmerPortal', 'Farmer Portal'), color: "bg-green-100 text-green-800 border-green-200", icon: Sprout },
    consumer: { title: t('consumerMarket', 'Consumer Market'), color: "bg-blue-100 text-blue-800 border-blue-200", icon: ShoppingBag },
    exporter: { title: t('exporterTrade', 'Exporter Trade'), color: "bg-amber-100 text-amber-800 border-amber-200", icon: Building2 }
  };

  const activeRoleBadge = roleLabels[role] || { title: "Portal", color: "bg-gray-100 text-gray-700", icon: Sprout };
  const RoleIcon = activeRoleBadge.icon;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-gray-200 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-green-700 to-green-500 flex items-center justify-center text-white shadow-md shadow-green-500/20">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 leading-tight">
              Kisan <span className="text-green-600">Setu</span>
            </h1>
            <p className="text-xs text-gray-500 font-medium">{t('tagline', "Farmer's Bridge to Market")}</p>
          </div>
        </div>

        {/* Role Pill */}
        <div className={`mt-3 px-2.5 py-1 rounded-md border text-xs font-semibold flex items-center gap-1.5 w-fit ${activeRoleBadge.color}`}>
          <RoleIcon className="w-3.5 h-3.5" />
          <span>{activeRoleBadge.title}</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const ItemIcon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-colors duration-150 ${
                  isActive
                    ? 'bg-green-50 text-green-700 font-semibold shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <ItemIcon className={`w-5 h-5 ${isActive ? 'text-green-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                  <span className="flex-1">{item.name}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-green-600 text-white font-black text-xs">
                      {item.badge}
                    </span>
                  )}
                  {isActive && <div className="w-1.5 h-4 bg-green-600 rounded-full" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Language Switcher Widget in Sidebar */}
      <div className="px-3 py-2 border-t border-gray-100 bg-gray-50/30">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1 px-1">
          <span className="font-semibold uppercase tracking-wider text-[10px]">Language / भाषा</span>
          <span className="font-bold text-green-700">{language}</span>
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-800 bg-white shadow-2xs focus:ring-2 focus:ring-green-500"
        >
          {languagesList.map((l) => (
            <option key={l.name} value={l.name}>
              {l.native} ({l.name})
            </option>
          ))}
        </select>
      </div>

      {/* User Profile & Help / Details Section */}
      <div className="p-3 border-t border-gray-100 bg-gray-50/50">
        <div 
          onClick={() => setShowDetailsModal(true)}
          className="flex items-center gap-3 p-2 rounded-xl bg-white border border-gray-200/80 shadow-xs mb-2 hover:border-green-300 hover:bg-green-50/40 transition-all cursor-pointer group"
          title="Click to view My Details"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name || user.companyName} className="w-9 h-9 rounded-full object-cover border border-gray-200 group-hover:scale-105 transition-transform" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-sm group-hover:scale-105 transition-transform">
              {(user?.name || user?.companyName || 'U').charAt(0)}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <p className="text-xs font-semibold text-gray-900 truncate group-hover:text-green-800">
                {user?.name || user?.companyName || 'Kisan User'}
              </p>
              <CheckCircle2 className="w-3 h-3 text-green-600 shrink-0" />
            </div>
            <p className="text-[11px] text-gray-500 truncate">
              {user?.village || user?.city || 'Verified Account'}
            </p>
          </div>
        </div>

        {/* Quick Actions: My Details & Help/Support */}
        <div className="grid grid-cols-2 gap-1.5 mb-2">
          <button
            type="button"
            onClick={() => setShowDetailsModal(true)}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:text-green-700 hover:bg-green-50 text-[11px] font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-green-600" />
            <span>My Details</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:text-blue-700 hover:bg-blue-50 text-[11px] font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5 text-blue-600" />
            <span>Help / Support</span>
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t('switchRole', 'Switch Role / Exit')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet Header Bar (Visible on <1024px) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-30 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-green-600" />
            <span className="font-bold text-gray-900">Kisan Setu</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${activeRoleBadge.color}`}>
              {activeRoleBadge.title}
            </span>
          </div>
        </div>

        {/* Mobile Header Right Actions: Cart & Notification Bell */}
        <div className="flex items-center gap-1.5">
          {role === 'consumer' && (
            <NavLink
              to="/consumer/cart"
              className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 relative"
              title="Cart"
            >
              <ShoppingCart className="w-5 h-5 text-gray-700" />
              {totalItemsCount > 0 && (
                <span className="absolute top-1 right-1 bg-green-600 text-white font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItemsCount}
                </span>
              )}
            </NavLink>
          )}
          <NotificationPopover role={role} />
        </div>
      </div>

      {/* Desktop Sidebar (Fixed, Always Visible on >=1024px) */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-20 shadow-xs">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay for <1024px) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          {/* Dimmed backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-150"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[80vw] z-50 bg-white shadow-2xl animate-in slide-in-from-left duration-150">
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Embedded Profile & Support Modals */}
      <MyDetailsModal 
        isOpen={showDetailsModal} 
        onClose={() => setShowDetailsModal(false)} 
      />

      <HelpSupportModal 
        isOpen={showHelpModal} 
        onClose={() => setShowHelpModal(false)} 
      />
    </>
  );
};
