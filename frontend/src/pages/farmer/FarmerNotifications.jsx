import React, { useEffect, useState } from 'react';
import { 
  ShoppingBag, 
  Cloud, 
  FileText, 
  TrendingUp, 
  AlertTriangle, 
  CheckCheck, 
  Bell,
  Clock
} from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const FarmerNotifications = () => {
  const { showToast } = useToast();
  const { t } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadNotifications = () => {
    setLoading(true);
    notificationService.getNotifications()
      .then(res => setNotifications(res))
      .catch(err => console.error("Error loading notifications", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      showToast("All notifications marked as read");
    } catch (err) {
      showToast("Failed to mark all read", "error");
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'Orders':
        return <ShoppingBag className="w-5 h-5 text-blue-600" />;
      case 'Weather':
        return <Cloud className="w-5 h-5 text-sky-500" />;
      case 'Schemes':
        return <FileText className="w-5 h-5 text-purple-600" />;
      case 'Market':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'Alerts':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const filtered = activeFilter === 'All'
    ? notifications
    : notifications.filter(n => n.type.toLowerCase() === activeFilter.toLowerCase());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {t('notificationsTitle', 'Notifications')}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Operational advisories, dispatch updates, weather alerts, and government schemes.
          </p>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-xs transition-colors shadow-xs w-fit"
        >
          <CheckCheck className="w-4 h-4 text-green-600" />
          <span>{t('markAllRead', 'Mark all read')}</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['All', 'Orders', 'Weather', 'Schemes', 'Market', 'Alerts'].map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              activeFilter === f
                ? 'bg-green-600 text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notification Feed (Single Column, Max-W-2xl Centered) */}
      {loading ? (
        <LoadingSpinner text="Loading notification feed..." />
      ) : (
        <div className="max-w-2xl mx-auto space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl shadow-xs transition-all flex items-start gap-4 ${
                !item.read
                  ? 'bg-white border-l-4 border-blue-600 border-y border-r border-gray-200/80 shadow-xs'
                  : 'bg-gray-50/80 border border-gray-200/60'
              }`}
            >
              {/* Left Icon */}
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 shadow-xs flex items-center justify-center shrink-0">
                {getNotificationIcon(item.type)}
              </div>

              {/* Body */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">
                    {item.title}
                  </h3>
                  <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
