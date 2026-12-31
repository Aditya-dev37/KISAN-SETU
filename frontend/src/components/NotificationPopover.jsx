import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  ShoppingBag, 
  Truck, 
  TrendingUp, 
  Cloud, 
  FileText, 
  AlertTriangle, 
  CheckCheck, 
  Check, 
  Trash2, 
  X, 
  ExternalLink,
  ChevronRight,
  Leaf,
  Sparkles,
  Info
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { notifications as defaultMockNotifications } from '../mock/notifications';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Map icon string to Lucide icon component
const ICON_MAP = {
  ShoppingBag,
  Truck,
  TrendingUp,
  Cloud,
  FileText,
  AlertTriangle,
  Leaf,
  Info
};

// Map notification category to badge color
const COLOR_STYLES = {
  blue: { bg: 'bg-blue-50 text-blue-600 border-blue-100', dot: 'bg-blue-500' },
  green: { bg: 'bg-green-50 text-green-700 border-green-100', dot: 'bg-green-500' },
  emerald: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-100', dot: 'bg-emerald-500' },
  sky: { bg: 'bg-sky-50 text-sky-600 border-sky-100', dot: 'bg-sky-500' },
  purple: { bg: 'bg-purple-50 text-purple-700 border-purple-100', dot: 'bg-purple-500' },
  red: { bg: 'bg-rose-50 text-rose-600 border-rose-100', dot: 'bg-rose-500' },
  amber: { bg: 'bg-amber-50 text-amber-700 border-amber-100', dot: 'bg-amber-500' },
};

export const NotificationPopover = ({ role = 'farmer' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { t } = useAuth();
  const { showToast } = useToast();

  // Fetch notifications based on role
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationService.getNotifications({ role });
      if (res && res.data && res.data.length > 0) {
        setNotifications(res.data);
      } else {
        // Fallback to mock notifications matching role
        const filtered = defaultMockNotifications.filter(
          n => !n.targetRole || n.targetRole === role || n.targetRole === 'all'
        );
        setNotifications(filtered.length > 0 ? filtered : defaultMockNotifications);
      }
    } catch (err) {
      console.warn('API fetch failed, using mock notifications:', err);
      const filtered = defaultMockNotifications.filter(
        n => !n.targetRole || n.targetRole === role || n.targetRole === 'all'
      );
      setNotifications(filtered.length > 0 ? filtered : defaultMockNotifications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [role]);

  // Click outside to dismiss popover
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead(role).catch(() => {});
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      showToast?.(t('allReadToast', 'All notifications marked as read'));
    } catch {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const handleMarkOneRead = async (e, id) => {
    e.stopPropagation();
    try {
      await notificationService.markRead(id).catch(() => {});
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  const handleClearAll = async () => {
    try {
      await notificationService.clearNotifications(role).catch(() => {});
      setNotifications([]);
      showToast?.(t('clearedToast', 'Notifications cleared'));
    } catch {
      setNotifications([]);
    }
  };

  const handleItemClick = (notification) => {
    // Mark as read
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    notificationService.markRead(notification.id).catch(() => {});
    setIsOpen(false);

    // Navigate to relevant path
    if (notification.link) {
      navigate(notification.link);
    } else if (notification.type === 'Orders') {
      if (role === 'farmer') navigate('/farmer/store');
      else if (role === 'consumer') navigate('/consumer/orders');
      else if (role === 'exporter') navigate('/exporter/orders');
    } else if (notification.type === 'Market') {
      if (role === 'farmer') navigate('/farmer/mandi-prices');
      else navigate('/consumer/marketplace');
    } else if (notification.type === 'Weather' || notification.type === 'Alerts') {
      if (role === 'farmer') navigate('/farmer/dashboard');
    }
  };

  // Filter tabs
  const categories = ['All', 'Orders', 'Market', 'Alerts'];
  const filteredNotifications = notifications.filter(item => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Orders') return item.type === 'Orders';
    if (activeFilter === 'Market') return item.type === 'Market';
    if (activeFilter === 'Alerts') return item.type === 'Alerts' || item.type === 'Weather' || item.type === 'Schemes';
    return true;
  });

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Global Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className={`relative p-2.5 rounded-xl border transition-all duration-200 outline-none flex items-center justify-center ${
          isOpen 
            ? 'bg-green-100 text-green-800 border-green-300 ring-2 ring-green-500/20 shadow-sm' 
            : 'bg-white hover:bg-gray-50 text-gray-700 hover:text-green-700 border-gray-200 shadow-2xs hover:border-gray-300'
        }`}
        title={t('notifications', 'Notifications')}
        aria-label="Open notifications menu"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5 transition-transform duration-200 group-hover:rotate-12" />

        {/* Unread Counter Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-black text-white shadow-md ring-2 ring-white animate-in zoom-in duration-150">
            {unreadCount > 9 ? '9+' : unreadCount}
            <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping" />
          </span>
        )}
      </button>

      {/* Pop Menu Dropdown */}
      {isOpen && (
        <div 
          className="absolute right-0 sm:right-0 mt-2 w-80 sm:w-96 max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-gray-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 origin-top-right"
          role="menu"
          aria-orientation="vertical"
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-gray-50 via-white to-gray-50 border-b border-gray-100">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-100 text-green-700 flex items-center justify-center font-bold">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 leading-none">
                    {t('notificationsTitle', 'Notifications')}
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {unreadCount > 0 ? `${unreadCount} unread update${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
                  </p>
                </div>
              </div>

              {/* Header Action Buttons */}
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200/60"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mark all read</span>
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Clear all"
                    aria-label="Clear all notifications"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1 mt-3 pt-2 border-t border-gray-100 overflow-x-auto no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeFilter === cat
                      ? 'bg-green-600 text-white shadow-2xs'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Notification Items List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-100/80 bg-white">
            {loading ? (
              <div className="p-8 text-center text-sm text-gray-500">
                <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                Loading alerts...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                  <Bell className="w-6 h-6 stroke-1" />
                </div>
                <p className="text-sm font-semibold text-gray-700">No notifications in this filter</p>
                <p className="text-xs text-gray-400 mt-1">
                  You're fully up to date with the latest market & order updates.
                </p>
              </div>
            ) : (
              filteredNotifications.map((item) => {
                const IconComponent = ICON_MAP[item.icon] || Bell;
                const style = COLOR_STYLES[item.color] || COLOR_STYLES.blue;

                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className={`group relative p-3.5 flex items-start gap-3 hover:bg-gray-50/90 transition-all duration-150 cursor-pointer ${
                      !item.read ? 'bg-green-50/25' : 'bg-white'
                    }`}
                  >
                    {/* Unread Left Border Accent */}
                    {!item.read && (
                      <span className="absolute left-0 top-3 bottom-3 w-1 bg-green-500 rounded-r-full" />
                    )}

                    {/* Icon Badge */}
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${style.bg}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>

                    {/* Content Details */}
                    <div className="flex-1 min-w-0 pr-1">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          {item.type}
                        </span>
                        <span className="text-[11px] text-gray-400 font-medium shrink-0">
                          {item.timestamp}
                        </span>
                      </div>

                      <h4 className={`text-xs font-bold leading-snug ${!item.read ? 'text-gray-900' : 'text-gray-700'}`}>
                        {item.title}
                      </h4>

                      <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed font-normal">
                        {item.description}
                      </p>
                    </div>

                    {/* Mark as read quick action button */}
                    {!item.read && (
                      <button
                        onClick={(e) => handleMarkOneRead(e, item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-gray-400 hover:text-green-700 hover:bg-green-50 transition-all shrink-0 self-center"
                        title="Mark as read"
                        aria-label="Mark notification as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span className="flex items-center gap-1 text-[11px] font-medium text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live notifications enabled
            </span>
            <span className="text-[11px] text-gray-400 font-medium">
              {notifications.length} total
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
