import React, { useState } from 'react';
import { ShoppingBag, Truck, Leaf, FileText, CheckCheck, Clock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const ConsumerNotifications = () => {
  const { showToast } = useToast();
  const { t } = useAuth();
  const [activeFilter, setActiveFilter] = useState('All');

  const [notifications, setNotifications] = useState([
    {
      id: "cn-1",
      type: "Order Updates",
      title: "Order Confirmed & Routed",
      description: "Your order #KS-2026-8802 has been received by Sunita Devi Jadhav (Junnar). Expected harvest prep this afternoon.",
      timestamp: "1 hour ago",
      read: false,
      icon: ShoppingBag,
      color: "blue"
    },
    {
      id: "cn-2",
      type: "Delivery Alerts",
      title: "Logistics Vehicle Dispatched",
      description: "Driver Ramesh on route with your fresh produce consignment. Estimated delivery window: 2:00 PM – 4:00 PM.",
      timestamp: "3 hours ago",
      read: false,
      icon: Truck,
      color: "green"
    },
    {
      id: "cn-3",
      type: "Nearby Arrivals",
      title: "Fresh Harvest Alert: Kolar Bananas",
      description: "Chennappa Reddy just listed fresh tree-ripened Robusta Bananas (5.1 km away). First 20 orders get free delivery.",
      timestamp: "6 hours ago",
      read: true,
      icon: Leaf,
      color: "emerald"
    },
    {
      id: "cn-4",
      type: "Schemes",
      title: "Consumer Fair Price Direct Portal",
      description: "Ministry of Agriculture updates direct farm-to-consumer zero-commission subsidy caps for suburban delivery zones.",
      timestamp: "1 day ago",
      read: true,
      icon: FileText,
      color: "purple"
    }
  ]);

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast("All consumer notifications marked as read");
  };

  const filtered = activeFilter === 'All'
    ? notifications
    : notifications.filter(n => n.type.toLowerCase() === activeFilter.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t('notificationsTitle', 'Notifications')}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Real-time delivery milestones, fresh farm harvests, and direct-to-consumer news.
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
        {['All', 'Order Updates', 'Delivery Alerts', 'Nearby Arrivals', 'Schemes'].map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              activeFilter === f
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notifications List (Single Column, Max-W-2xl) */}
      <div className="max-w-2xl mx-auto space-y-3">
        {filtered.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl shadow-xs transition-all flex items-start gap-4 ${
                !item.read
                  ? 'bg-white border-l-4 border-blue-600 border-y border-r border-gray-200/80'
                  : 'bg-gray-50/80 border border-gray-200/60'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 shadow-xs flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{item.title}</h3>
                  <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
